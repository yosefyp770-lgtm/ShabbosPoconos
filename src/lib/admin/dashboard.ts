import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";

export interface DashboardStats {
  rooms: { total: number; booked: number; onHold: number; blocked: number; available: number };
  guests: { adults: number; children: number; under2: number; cribs: number; cots: number };
  money: { collectedCents: number; balanceDueCents: number };
  realRoomsConfirmed: boolean;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const db = supabaseAdmin();

  const { data: rooms } = await db.from("rooms").select("status").returns<{ status: string }[]>();
  const roomCounts = { total: 0, booked: 0, onHold: 0, blocked: 0, available: 0 };
  for (const r of rooms ?? []) {
    roomCounts.total += 1;
    if (r.status === "booked") roomCounts.booked += 1;
    else if (r.status === "on_hold") roomCounts.onHold += 1;
    else if (r.status === "blocked") roomCounts.blocked += 1;
    else roomCounts.available += 1;
  }

  const { data: bookingRooms } = await db
    .from("booking_rooms")
    .select("adults, children, under2, cribs, cots, bookings!inner(status)")
    .returns<
      {
        adults: number;
        children: number;
        under2: number;
        cribs: number;
        cots: number;
        bookings: { status: string };
      }[]
    >();

  const guests = { adults: 0, children: 0, under2: 0, cribs: 0, cots: 0 };
  for (const br of bookingRooms ?? []) {
    if (br.bookings.status === "cancelled") continue;
    guests.adults += br.adults;
    guests.children += br.children;
    guests.under2 += br.under2;
    guests.cribs += br.cribs;
    guests.cots += br.cots;
  }

  const { data: bookings } = await db
    .from("bookings")
    .select("id, total_cents, status")
    .neq("status", "cancelled")
    .returns<{ id: string; total_cents: number; status: string }[]>();

  const { data: payments } = await db
    .from("payments")
    .select("booking_id, amount_cents, status")
    .returns<{ booking_id: string; amount_cents: number; status: string }[]>();

  const paidByBooking = new Map<string, number>();
  for (const p of payments ?? []) {
    if (p.status === "refunded") continue;
    paidByBooking.set(p.booking_id, (paidByBooking.get(p.booking_id) ?? 0) + p.amount_cents);
  }

  let collectedCents = 0;
  let balanceDueCents = 0;
  for (const b of bookings ?? []) {
    const paid = paidByBooking.get(b.id) ?? 0;
    collectedCents += paid;
    balanceDueCents += Math.max(0, b.total_cents - paid);
  }

  const { data: pricing } = await db
    .from("pricing_settings")
    .select("real_rooms_confirmed")
    .returns<{ real_rooms_confirmed: boolean }[]>()
    .maybeSingle();

  return {
    rooms: roomCounts,
    guests,
    money: { collectedCents, balanceDueCents },
    realRoomsConfirmed: (pricing as unknown as { real_rooms_confirmed: boolean } | null)
      ?.real_rooms_confirmed ?? false,
  };
}
