import { beforeEach, describe, expect, it, vi } from "vitest";

// A minimal stand-in for the Supabase query builder, covering exactly the
// chains the webhook route uses (`.select().eq().single()`, `.insert()`,
// `.update().eq()`, `.delete().in()/.eq()`, and `.rpc()`). Each table is a
// plain in-memory array/map so assertions can read back real state instead
// of inspecting mock call arguments.
function createFakeDb() {
  const state = {
    stripe_webhook_events: new Map<string, { id: string; type: string; processed_at: string | null }>(),
    room_holds: [] as { room_id: string; stripe_checkout_session_id: string | null }[],
    booking_rooms: [] as { room_id: string | null; booking_id: string }[],
    rooms: new Map<string, { status: string }>(),
    bookings: new Map<string, { status: string; flagged_reason: string | null }>(),
    payments: [] as Record<string, unknown>[],
    payment_flags: [] as Record<string, unknown>[],
  };

  function from(table: keyof typeof state | string) {
    type Row = Record<string, unknown>;
    let pendingInsert: Row | null = null;
    let pendingUpdate: Row | null = null;
    let isDelete = false;
    const filters: { col: string; val: unknown; op: "eq" | "in" }[] = [];
    let wantsSingle = false;

    const builder = {
      select() {
        return builder;
      },
      insert(row: Row) {
        pendingInsert = row;
        return builder;
      },
      update(row: Row) {
        pendingUpdate = row;
        return builder;
      },
      delete() {
        isDelete = true;
        return builder;
      },
      eq(col: string, val: unknown) {
        filters.push({ col, val, op: "eq" });
        return builder;
      },
      in(col: string, vals: unknown[]) {
        filters.push({ col, val: vals, op: "in" });
        return builder;
      },
      single() {
        wantsSingle = true;
        return builder;
      },
      then(resolve: (v: { data: unknown; error: unknown }) => void) {
        resolve(execute());
      },
    };

    function matches(row: Row) {
      return filters.every((f) =>
        f.op === "eq" ? row[f.col] === f.val : (f.val as unknown[]).includes(row[f.col])
      );
    }

    function execute(): { data: unknown; error: unknown } {
      if (table === "stripe_webhook_events") {
        const events = state.stripe_webhook_events;
        if (pendingInsert) {
          const id = pendingInsert.id as string;
          if (events.has(id)) return { data: null, error: { message: "duplicate key" } };
          events.set(id, { id, type: pendingInsert.type as string, processed_at: null });
          return { data: null, error: null };
        }
        if (pendingUpdate) {
          const idFilter = filters.find((f) => f.col === "id");
          const row = idFilter && events.get(idFilter.val as string);
          if (row) Object.assign(row, pendingUpdate);
          return { data: null, error: null };
        }
        if (isDelete) {
          const idFilter = filters.find((f) => f.col === "id");
          if (idFilter) events.delete(idFilter.val as string);
          return { data: null, error: null };
        }
        return { data: null, error: null };
      }

      if (table === "room_holds") {
        if (pendingInsert) {
          state.room_holds.push(pendingInsert as (typeof state.room_holds)[number]);
          return { data: null, error: null };
        }
        if (isDelete) {
          state.room_holds = state.room_holds.filter((h) => !matches(h));
          return { data: null, error: null };
        }
        return { data: state.room_holds.filter((h) => matches(h)), error: null };
      }

      if (table === "booking_rooms") {
        return { data: state.booking_rooms.filter((r) => matches(r)), error: null };
      }

      if (table === "rooms") {
        if (pendingUpdate) {
          const idFilter = filters.find((f) => f.col === "id");
          const row = idFilter && state.rooms.get(idFilter.val as string);
          if (row) Object.assign(row, pendingUpdate);
          return { data: null, error: null };
        }
        const idFilter = filters.find((f) => f.col === "id");
        const row = idFilter ? state.rooms.get(idFilter.val as string) : null;
        return wantsSingle ? { data: row ?? null, error: null } : { data: row ? [row] : [], error: null };
      }

      if (table === "bookings") {
        if (pendingUpdate) {
          const idFilter = filters.find((f) => f.col === "id");
          const row = idFilter && state.bookings.get(idFilter.val as string);
          if (row) Object.assign(row, pendingUpdate);
          return { data: null, error: null };
        }
        return { data: null, error: null };
      }

      if (table === "payments") {
        if (pendingInsert) {
          state.payments.push(pendingInsert as Row);
          return { data: null, error: null };
        }
        return { data: state.payments, error: null };
      }

      if (table === "payment_flags") {
        if (pendingInsert) {
          state.payment_flags.push(pendingInsert as Row);
          return { data: null, error: null };
        }
        return { data: state.payment_flags, error: null };
      }

      return { data: null, error: null };
    }

    return builder;
  }

  return {
    state,
    from,
    async rpc(fn: string, args: { p_room_id: string }) {
      if (fn === "release_room_hold") {
        const room = state.rooms.get(args.p_room_id);
        if (room) room.status = "available";
        state.room_holds = state.room_holds.filter((h) => h.room_id !== args.p_room_id);
      }
      return { data: null, error: null };
    },
  };
}

const sendBookingEmailsMock = vi.fn().mockResolvedValue(undefined);

vi.mock("@/lib/email/sendBookingEmails", () => ({
  sendBookingEmails: (...args: unknown[]) => sendBookingEmailsMock(...args),
}));

let fakeDb: ReturnType<typeof createFakeDb>;
vi.mock("@/lib/supabase/admin", () => ({
  supabaseAdmin: () => fakeDb,
}));

const constructEventMock = vi.fn();
vi.mock("@/lib/stripe", () => ({
  stripeClient: () => ({ webhooks: { constructEvent: constructEventMock } }),
}));

function makeRequest(body: string, signature = "valid-signature") {
  return new Request("https://example.com/api/webhooks/stripe", {
    method: "POST",
    headers: { "stripe-signature": signature },
    body,
  });
}

describe("Stripe webhook route", () => {
  beforeEach(() => {
    vi.resetModules();
    fakeDb = createFakeDb();
    constructEventMock.mockReset();
    sendBookingEmailsMock.mockClear();
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
  });

  it("marks the booking paid and releases the hold on checkout.session.completed", async () => {
    const { POST } = await import("./route");

    fakeDb.state.rooms.set("room-1", { status: "on_hold" });
    fakeDb.state.bookings.set("booking-1", { status: "pending_payment", flagged_reason: null });
    fakeDb.state.booking_rooms.push({ room_id: "room-1", booking_id: "booking-1" });
    fakeDb.state.room_holds.push({ room_id: "room-1", stripe_checkout_session_id: "cs_123" });

    constructEventMock.mockReturnValue({
      id: "evt_1",
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_123",
          metadata: { booking_id: "booking-1" },
          amount_total: 164900,
          payment_intent: "pi_123",
        },
      },
    });

    const res = await POST(makeRequest("{}"));
    expect(res.status).toBe(200);

    expect(fakeDb.state.rooms.get("room-1")?.status).toBe("booked");
    expect(fakeDb.state.bookings.get("booking-1")?.status).toBe("paid");
    expect(fakeDb.state.room_holds).toHaveLength(0);
    expect(fakeDb.state.payments).toHaveLength(1);
    expect(fakeDb.state.payments[0]).toMatchObject({
      amount_cents: 164900,
      stripe_payment_intent_id: "pi_123",
    });
    expect(sendBookingEmailsMock).toHaveBeenCalledWith("booking-1", { flagged: false });
  });

  it("flags the booking instead of silently booking a room whose hold already expired", async () => {
    const { POST } = await import("./route");

    // The room was never put on_hold under this session (hold expired and
    // was swept, or reassigned) by the time payment came through.
    fakeDb.state.rooms.set("room-1", { status: "available" });
    fakeDb.state.bookings.set("booking-1", { status: "pending_payment", flagged_reason: null });
    fakeDb.state.booking_rooms.push({ room_id: "room-1", booking_id: "booking-1" });

    constructEventMock.mockReturnValue({
      id: "evt_2",
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_456",
          metadata: { booking_id: "booking-1" },
          amount_total: 79900,
          payment_intent: "pi_456",
        },
      },
    });

    const res = await POST(makeRequest("{}"));
    expect(res.status).toBe(200);

    // The room itself is left untouched for a human to sort out...
    expect(fakeDb.state.rooms.get("room-1")?.status).toBe("available");
    // ...but the booking and a payment_flags row both surface it, and the
    // payment is still recorded so the guest's money isn't lost from view.
    expect(fakeDb.state.bookings.get("booking-1")?.status).toBe("flagged");
    expect(fakeDb.state.bookings.get("booking-1")?.flagged_reason).toBeTruthy();
    expect(fakeDb.state.payment_flags).toHaveLength(1);
    expect(fakeDb.state.payments).toHaveLength(1);
    expect(sendBookingEmailsMock).toHaveBeenCalledWith("booking-1", { flagged: true });
  });

  it("treats a duplicate webhook delivery as a safe no-op", async () => {
    const { POST } = await import("./route");

    fakeDb.state.rooms.set("room-1", { status: "on_hold" });
    fakeDb.state.bookings.set("booking-1", { status: "pending_payment", flagged_reason: null });
    fakeDb.state.booking_rooms.push({ room_id: "room-1", booking_id: "booking-1" });
    fakeDb.state.room_holds.push({ room_id: "room-1", stripe_checkout_session_id: "cs_789" });

    const event = {
      id: "evt_3",
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_789",
          metadata: { booking_id: "booking-1" },
          amount_total: 79900,
          payment_intent: "pi_789",
        },
      },
    };
    constructEventMock.mockReturnValue(event);

    const first = await POST(makeRequest("{}"));
    expect(first.status).toBe(200);
    expect(fakeDb.state.payments).toHaveLength(1);
    expect(sendBookingEmailsMock).toHaveBeenCalledTimes(1);

    // Stripe retries the exact same event (same id) a second time.
    const second = await POST(makeRequest("{}"));
    const secondBody = await second.json();
    expect(second.status).toBe(200);
    expect(secondBody).toMatchObject({ received: true, duplicate: true });

    // Nothing was processed twice: still one payment, one email send, and
    // the room/booking state wasn't touched again.
    expect(fakeDb.state.payments).toHaveLength(1);
    expect(sendBookingEmailsMock).toHaveBeenCalledTimes(1);
    expect(fakeDb.state.rooms.get("room-1")?.status).toBe("booked");
  });

  it("un-claims the event on a processing error so Stripe's retry can reprocess it", async () => {
    const { POST } = await import("./route");

    // No booking_id in metadata would normally just skip quietly, so force
    // a real failure: make the email send reject, which happens inside the
    // same try/catch as the DB writes.
    fakeDb.state.rooms.set("room-1", { status: "on_hold" });
    fakeDb.state.bookings.set("booking-1", { status: "pending_payment", flagged_reason: null });
    fakeDb.state.booking_rooms.push({ room_id: "room-1", booking_id: "booking-1" });

    const originalUpdate = fakeDb.from;
    fakeDb.from = (table: string) => {
      if (table === "bookings") {
        throw new Error("simulated transient failure");
      }
      return originalUpdate(table);
    };

    constructEventMock.mockReturnValue({
      id: "evt_4",
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_999",
          metadata: { booking_id: "booking-1" },
          amount_total: 79900,
          payment_intent: "pi_999",
        },
      },
    });

    const res = await POST(makeRequest("{}"));
    expect(res.status).toBe(500);
    expect(fakeDb.state.stripe_webhook_events.has("evt_4")).toBe(false);

    // Restore and retry the same event: it must be processed, not skipped.
    fakeDb.from = originalUpdate;
    const retry = await POST(makeRequest("{}"));
    expect(retry.status).toBe(200);
    expect(fakeDb.state.bookings.get("booking-1")?.status).toBe("paid");
  });

  it("releases the hold and cancels the booking on checkout.session.expired", async () => {
    const { POST } = await import("./route");

    fakeDb.state.rooms.set("room-1", { status: "on_hold" });
    fakeDb.state.bookings.set("booking-1", { status: "pending_payment", flagged_reason: null });
    fakeDb.state.room_holds.push({ room_id: "room-1", stripe_checkout_session_id: "cs_expired" });

    constructEventMock.mockReturnValue({
      id: "evt_5",
      type: "checkout.session.expired",
      data: {
        object: {
          id: "cs_expired",
          metadata: { booking_id: "booking-1" },
        },
      },
    });

    const res = await POST(makeRequest("{}"));
    expect(res.status).toBe(200);
    expect(fakeDb.state.rooms.get("room-1")?.status).toBe("available");
    expect(fakeDb.state.bookings.get("booking-1")?.status).toBe("cancelled");
  });

  it("rejects a request with an invalid signature", async () => {
    const { POST } = await import("./route");
    constructEventMock.mockImplementation(() => {
      throw new Error("bad signature");
    });

    const res = await POST(makeRequest("{}", "bad-signature"));
    expect(res.status).toBe(400);
  });
});
