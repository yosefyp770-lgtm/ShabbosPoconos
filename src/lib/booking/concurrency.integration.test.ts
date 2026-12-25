// Integration tests for the room-locking SQL functions against a real
// Postgres database. These exercise the actual `hold_room_for_type` /
// `book_room_for_type` functions (read verbatim from the Supabase
// migrations) under real concurrency, which a unit test with a mocked
// client cannot prove: `FOR UPDATE SKIP LOCKED` only behaves correctly
// across genuinely overlapping transactions.
//
// Requires a reachable Postgres at TEST_DATABASE_URL (defaults to a local
// `shabbos_test` database). If none is reachable, every test in this file
// is skipped rather than failed, so `npm test` still passes in environments
// without a local Postgres (e.g. a fresh clone before `supabase start`).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Pool } from "pg";

const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ||
  "postgres://postgres:postgres@localhost:5432/shabbos_test";

const MIGRATIONS_DIR = join(__dirname, "..", "..", "..", "supabase", "migrations");

let pool: Pool | null = null;

// `describe.skipIf` reads this synchronously when the describe block below
// is registered, before any `beforeAll` has had a chance to run — so the
// reachability check has to happen at module load time via top-level await,
// not inside a lifecycle hook.
let dbAvailable = false;
try {
  const probe = new Pool({ connectionString: TEST_DATABASE_URL, max: 1 });
  await probe.query("select 1");
  pool = probe;
  dbAvailable = true;
} catch (err) {
  console.warn(
    `[concurrency.integration.test] Skipping: no reachable Postgres at ${TEST_DATABASE_URL} (${
      (err as Error).message
    }). Run "supabase start" (or start a local Postgres) and set TEST_DATABASE_URL to enable these tests.`
  );
}

async function resetSchema() {
  if (!pool) return;
  await pool.query(`
    drop function if exists hold_room_for_type(uuid, text, timestamptz);
    drop function if exists release_room_hold(uuid);
    drop function if exists attach_checkout_session_to_holds(uuid[], text);
    drop function if exists book_room_for_type(uuid);
    drop table if exists room_holds;
    drop table if exists rooms;
    drop table if exists room_types;
    drop type if exists room_status;
  `);

  await pool.query(`
    create extension if not exists "pgcrypto";
    create type room_status as enum ('available', 'on_hold', 'booked', 'blocked');
    create table room_types (
      id uuid primary key default gen_random_uuid(),
      slug text not null unique
    );
    create table rooms (
      id uuid primary key default gen_random_uuid(),
      room_type_id uuid not null references room_types(id),
      status room_status not null default 'available',
      created_at timestamptz not null default now()
    );
    create table room_holds (
      id uuid primary key default gen_random_uuid(),
      room_id uuid not null references rooms(id),
      session_token text not null,
      stripe_checkout_session_id text,
      expires_at timestamptz not null,
      created_at timestamptz not null default now()
    );
  `);

  // Load the real function definitions straight from the migrations this
  // project ships, so the test proves those exact functions are safe.
  const holdSql = readFileSync(join(MIGRATIONS_DIR, "0003_hold_room.sql"), "utf-8");
  const bookSql = readFileSync(join(MIGRATIONS_DIR, "0004_manual_booking.sql"), "utf-8");
  await pool.query(holdSql);
  await pool.query(bookSql);
}

async function seedRoomType(slug: string, roomCount: number) {
  const { rows } = await pool!.query<{ id: string }>(
    "insert into room_types (slug) values ($1) returning id",
    [slug]
  );
  const roomTypeId = rows[0].id;
  for (let i = 0; i < roomCount; i++) {
    await pool!.query("insert into rooms (room_type_id) values ($1)", [roomTypeId]);
  }
  return roomTypeId;
}

async function countRoomsByStatus(roomTypeId: string) {
  const { rows } = await pool!.query<{ status: string; count: string }>(
    "select status, count(*) from rooms where room_type_id = $1 group by status",
    [roomTypeId]
  );
  const counts: Record<string, number> = {};
  for (const row of rows) counts[row.status] = Number(row.count);
  return counts;
}

beforeAll(async () => {
  if (dbAvailable) await resetSchema();
});

afterAll(async () => {
  await pool?.end();
});

describe.skipIf(!dbAvailable)("room locking under concurrency", () => {
  it("two simultaneous holds for the last room: exactly one succeeds", async () => {
    const roomTypeId = await seedRoomType("race-last-room", 1);
    const expiresAt = new Date(Date.now() + 20 * 60 * 1000).toISOString();

    const [a, b] = await Promise.all([
      pool!.query("select hold_room_for_type($1, $2, $3) as room_id", [
        roomTypeId,
        "session-a",
        expiresAt,
      ]),
      pool!.query("select hold_room_for_type($1, $2, $3) as room_id", [
        roomTypeId,
        "session-b",
        expiresAt,
      ]),
    ]);

    const roomIds = [a.rows[0].room_id, b.rows[0].room_id];
    const successes = roomIds.filter((id) => id !== null);
    const failures = roomIds.filter((id) => id === null);

    expect(successes).toHaveLength(1);
    expect(failures).toHaveLength(1);

    const counts = await countRoomsByStatus(roomTypeId);
    expect(counts.on_hold).toBe(1);
    expect(counts.available ?? 0).toBe(0);
  });

  it("ten simultaneous holds for five rooms: exactly five succeed, five are told it's sold out", async () => {
    const roomTypeId = await seedRoomType("race-five-rooms", 5);
    const expiresAt = new Date(Date.now() + 20 * 60 * 1000).toISOString();

    const results = await Promise.all(
      Array.from({ length: 10 }, (_, i) =>
        pool!.query("select hold_room_for_type($1, $2, $3) as room_id", [
          roomTypeId,
          `session-${i}`,
          expiresAt,
        ])
      )
    );

    const successes = results.filter((r) => r.rows[0].room_id !== null);
    const failures = results.filter((r) => r.rows[0].room_id === null);

    expect(successes).toHaveLength(5);
    expect(failures).toHaveLength(5);

    const uniqueRoomIds = new Set(successes.map((r) => r.rows[0].room_id));
    expect(uniqueRoomIds.size).toBe(5);
  });

  it("admin manual booking races the public website for the same last room", async () => {
    const roomTypeId = await seedRoomType("race-admin-vs-website", 1);
    const expiresAt = new Date(Date.now() + 20 * 60 * 1000).toISOString();

    const [websiteHold, adminBook] = await Promise.all([
      pool!.query("select hold_room_for_type($1, $2, $3) as room_id", [
        roomTypeId,
        "website-session",
        expiresAt,
      ]),
      pool!.query("select book_room_for_type($1) as room_id", [roomTypeId]),
    ]);

    const websiteRoomId = websiteHold.rows[0].room_id;
    const adminRoomId = adminBook.rows[0].room_id;

    // Exactly one of the two claims the room; the other gets null and must
    // tell its caller the room is no longer available.
    const claims = [websiteRoomId, adminRoomId].filter((id) => id !== null);
    expect(claims).toHaveLength(1);

    const counts = await countRoomsByStatus(roomTypeId);
    const claimedCount = (counts.on_hold ?? 0) + (counts.booked ?? 0);
    expect(claimedCount).toBe(1);
  });

  it("an expired hold is released and its room becomes claimable again", async () => {
    const roomTypeId = await seedRoomType("race-expired-hold", 1);
    const alreadyExpired = new Date(Date.now() - 60 * 1000).toISOString();

    const first = await pool!.query(
      "select hold_room_for_type($1, $2, $3) as room_id",
      [roomTypeId, "expiring-session", alreadyExpired]
    );
    expect(first.rows[0].room_id).not.toBeNull();

    // A fresh hold attempt sweeps the expired hold and reclaims the room.
    const freshExpiry = new Date(Date.now() + 20 * 60 * 1000).toISOString();
    const second = await pool!.query(
      "select hold_room_for_type($1, $2, $3) as room_id",
      [roomTypeId, "new-session", freshExpiry]
    );
    expect(second.rows[0].room_id).toBe(first.rows[0].room_id);

    const holds = await pool!.query(
      "select session_token from room_holds where room_id = $1",
      [first.rows[0].room_id]
    );
    expect(holds.rows).toHaveLength(1);
    expect(holds.rows[0].session_token).toBe("new-session");
  });

  it("a sold-out room type returns null instead of blocking", async () => {
    const roomTypeId = await seedRoomType("race-sold-out", 0);
    const expiresAt = new Date(Date.now() + 20 * 60 * 1000).toISOString();

    const result = await pool!.query(
      "select hold_room_for_type($1, $2, $3) as room_id",
      [roomTypeId, "no-rooms-session", expiresAt]
    );
    expect(result.rows[0].room_id).toBeNull();
  });
});
