import "server-only";
import { keptCents } from "@/lib/booking/refunds";
import { supabaseAdmin } from "@/lib/supabase/admin";

export interface BookingSpreadsheetRow {
  bookingRoomId: string;
  bookingId: string;
  reference: string;
  dateBooked: string;
  source: string;
  status: string;
  leadName: string;
  phone: string;
  email: string;
  address: string;
  roomType: string;
  roomNumber: string;
  adults: number;
  children: number;
  under2: number;
  guestNames: string;
  childAges: string;
  cribs: number;
  cots: number;
  connecting: string;
  allergies: string;
  seatingRequests: string;
  accessibility: string;
  guestNotes: string;
  privateNotes: string;
  bookingTotalCents: number;
  paidCents: number;
  balanceDueCents: number;
  paymentMethods: string;
  paymentStatus: string;
  /** True only for the first row of a multi-room booking — use this to avoid double-counting booking-level totals. */
  isFirstRoomOfBooking: boolean;
}

export async function getBookingsSpreadsheetRows(): Promise<BookingSpreadsheetRow[]> {
  const db = supabaseAdmin();

  const { data: bookings } = await db
    .from("bookings")
    .select("*")
    .order("created_at", { ascending: false })
    .returns<
      {
        id: string;
        reference: string;
        created_at: string;
        source: string;
        status: string;
        lead_first_name: string;
        lead_last_name: string;
        lead_phone: string;
        lead_email: string | null;
        lead_address: string | null;
        allergies_notes: string | null;
        seating_requests: string | null;
        accessibility_notes: string | null;
        guest_notes: string | null;
        private_notes: string | null;
        total_cents: number;
      }[]
    >();

  const { data: bookingRooms } = await db
    .from("booking_rooms")
    .select("*, guests(*), rooms(room_number)")
    .order("created_at")
    .returns<
      {
        id: string;
        booking_id: string;
        room_type_name_snapshot: string;
        adults: number;
        children: number;
        under2: number;
        cribs: number;
        cots: number;
        connecting: boolean;
        guests: { first_name: string | null; last_name: string | null; age_category: string; age: number | null }[];
        rooms: { room_number: string | null } | null;
      }[]
    >();

  const { data: payments } = await db
    .from("payments")
    .select("booking_id, amount_cents, refunded_cents, method, status")
    .returns<{ booking_id: string; amount_cents: number; refunded_cents: number; method: string; status: string }[]>();

  const paymentsByBooking = new Map<string, { amount: number; methods: Set<string> }>();
  for (const p of payments ?? []) {
    if (p.status === "refunded") continue;
    const entry = paymentsByBooking.get(p.booking_id) ?? { amount: 0, methods: new Set<string>() };
    entry.amount += keptCents(p);
    entry.methods.add(p.method);
    paymentsByBooking.set(p.booking_id, entry);
  }

  const rows: BookingSpreadsheetRow[] = [];

  for (const booking of bookings ?? []) {
    const roomsForBooking = (bookingRooms ?? []).filter((br) => br.booking_id === booking.id);
    const paid = paymentsByBooking.get(booking.id)?.amount ?? 0;
    const methods = Array.from(paymentsByBooking.get(booking.id)?.methods ?? []).join(", ");

    if (roomsForBooking.length === 0) continue;

    roomsForBooking.forEach((br, i) => {
      const guestNames = br.guests
        .map((g) => `${g.first_name ?? ""} ${g.last_name ?? ""}`.trim())
        .filter(Boolean)
        .join("; ");
      const childAges = br.guests
        .filter((g) => g.age_category !== "adult" && g.age !== null)
        .map((g) => g.age)
        .join(", ");

      rows.push({
        bookingRoomId: br.id,
        bookingId: booking.id,
        reference: booking.reference,
        dateBooked: booking.created_at,
        source: booking.source,
        status: booking.status,
        leadName: `${booking.lead_first_name} ${booking.lead_last_name}`,
        phone: booking.lead_phone,
        email: booking.lead_email ?? "",
        address: booking.lead_address ?? "",
        roomType: br.room_type_name_snapshot,
        roomNumber: br.rooms?.room_number ?? "",
        adults: br.adults,
        children: br.children,
        under2: br.under2,
        guestNames,
        childAges,
        cribs: br.cribs,
        cots: br.cots,
        connecting: br.connecting ? "Yes" : "",
        allergies: booking.allergies_notes ?? "",
        seatingRequests: booking.seating_requests ?? "",
        accessibility: booking.accessibility_notes ?? "",
        guestNotes: booking.guest_notes ?? "",
        privateNotes: booking.private_notes ?? "",
        bookingTotalCents: i === 0 ? booking.total_cents : 0,
        paidCents: i === 0 ? paid : 0,
        balanceDueCents: i === 0 ? Math.max(0, booking.total_cents - paid) : 0,
        paymentMethods: i === 0 ? methods : "",
        paymentStatus: booking.status,
        isFirstRoomOfBooking: i === 0,
      });
    });
  }

  return rows;
}
