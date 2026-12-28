import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";

interface RawBookingRoom {
  id: string;
  booking_id: string;
  room_type_name_snapshot: string;
  adults: number;
  children: number;
  under2: number;
  cribs: number;
  cots: number;
  connecting: boolean;
  rooms: { room_number: string | null } | null;
  guests: {
    first_name: string | null;
    last_name: string | null;
    age_category: string;
    age: number | null;
  }[];
}

interface RawBooking {
  id: string;
  reference: string;
  status: string;
  lead_first_name: string;
  lead_last_name: string;
  allergies_notes: string | null;
}

async function loadJoinedRooms(): Promise<{ bookings: RawBooking[]; rooms: RawBookingRoom[] }> {
  const db = supabaseAdmin();
  const { data: bookings } = await db
    .from("bookings")
    .select("id, reference, status, lead_first_name, lead_last_name, allergies_notes")
    .neq("status", "cancelled")
    .returns<RawBooking[]>();

  const { data: rooms } = await db
    .from("booking_rooms")
    .select("*, rooms(room_number), guests(*)")
    .returns<RawBookingRoom[]>();

  return { bookings: bookings ?? [], rooms: rooms ?? [] };
}

export async function getRoomingListRows(): Promise<(string | number)[][]> {
  const { bookings, rooms } = await loadJoinedRooms();
  const byBooking = new Map(bookings.map((b) => [b.id, b]));

  return rooms
    .filter((r) => byBooking.has(r.booking_id))
    .map((r) => {
      const b = byBooking.get(r.booking_id)!;
      return [
        r.rooms?.room_number ?? "TBD",
        r.room_type_name_snapshot,
        `${b.lead_first_name} ${b.lead_last_name}`,
        b.reference,
        r.adults,
        r.children,
        r.under2,
        r.cribs,
        r.cots,
        r.connecting ? "Yes" : "",
      ];
    });
}

export async function getMealCountRows(): Promise<(string | number)[][]> {
  const { bookings, rooms } = await loadJoinedRooms();
  const byBooking = new Map(bookings.map((b) => [b.id, b]));

  return rooms
    .filter((r) => byBooking.has(r.booking_id))
    .map((r) => {
      const b = byBooking.get(r.booking_id)!;
      return [
        b.reference,
        `${b.lead_first_name} ${b.lead_last_name}`,
        r.adults,
        r.children,
        r.under2,
        b.allergies_notes ?? "",
      ];
    });
}

export async function getGuestListRows(): Promise<(string | number)[][]> {
  const { bookings, rooms } = await loadJoinedRooms();
  const byBooking = new Map(bookings.map((b) => [b.id, b]));
  const out: (string | number)[][] = [];

  for (const r of rooms) {
    const b = byBooking.get(r.booking_id);
    if (!b) continue;
    for (const g of r.guests) {
      out.push([
        g.first_name ?? "",
        g.last_name ?? "",
        g.age_category === "adult" ? "Adult" : g.age_category === "child" ? "Child" : "Under 2",
        g.age ?? "",
        r.room_type_name_snapshot,
        r.rooms?.room_number ?? "TBD",
        b.reference,
        `${b.lead_first_name} ${b.lead_last_name}`,
      ]);
    }
  }
  return out;
}
