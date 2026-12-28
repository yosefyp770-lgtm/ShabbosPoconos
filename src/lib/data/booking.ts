import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { BookingRoomRow, BookingRow, GuestRow, PaymentRow } from "@/lib/supabase/types";

export interface BookingWithDetails extends BookingRow {
  booking_rooms: (BookingRoomRow & { guests: GuestRow[] })[];
  payments: PaymentRow[];
}

export async function getBookingByReference(
  reference: string
): Promise<BookingWithDetails | null> {
  return loadBookingDetails({ reference });
}

export async function getBookingById(id: string): Promise<BookingWithDetails | null> {
  return loadBookingDetails({ id });
}

async function loadBookingDetails(
  by: { reference: string } | { id: string }
): Promise<BookingWithDetails | null> {
  const db = supabaseAdmin();

  const base = db.from("bookings").select("*");
  const filtered =
    "reference" in by ? base.eq("reference", by.reference) : base.eq("id", by.id);
  const { data: booking } = await filtered.returns<BookingRow[]>().maybeSingle();

  if (!booking) return null;

  const { data: bookingRooms } = await db
    .from("booking_rooms")
    .select("*, guests(*)")
    .eq("booking_id", booking.id)
    .order("created_at")
    .returns<(BookingRoomRow & { guests: GuestRow[] })[]>();

  const { data: payments } = await db
    .from("payments")
    .select("*")
    .eq("booking_id", booking.id)
    .returns<PaymentRow[]>();

  return { ...booking, booking_rooms: bookingRooms ?? [], payments: payments ?? [] };
}
