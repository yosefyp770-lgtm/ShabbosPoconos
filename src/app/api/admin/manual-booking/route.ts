import { NextResponse } from "next/server";
import { getAdminUser, logAdminAction } from "@/lib/admin/auth";
import { getSiteSettings } from "@/lib/data/priceTable";
import { calculateBookingTotal } from "@/lib/booking/pricing";
import { validateBooking } from "@/lib/booking/limits";
import { ManualBookingSchema } from "@/lib/booking/serverSchema";
import { generateBookingReference } from "@/lib/booking/reference";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { GuestAgeCategory } from "@/lib/supabase/types";

export async function POST(req: Request) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Not authorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = ManualBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Some information is missing or invalid.", issues: parsed.error.issues },
      { status: 400 }
    );
  }
  const input = parsed.data;

  const limitIssues = validateBooking(input.rooms);
  if (limitIssues.length > 0) {
    return NextResponse.json({ error: limitIssues[0].message }, { status: 400 });
  }

  const settings = await getSiteSettings();
  const total = calculateBookingTotal(input.rooms, settings.priceTable, settings.tax);
  const finalTotalCents = Math.max(0, total.totalCents - input.discountCents);

  if (input.discountCents > 0 && !input.discountReason) {
    return NextResponse.json(
      { error: "A reason is required for a discount or custom price." },
      { status: 400 }
    );
  }

  const db = supabaseAdmin();

  const bookedRoomIds: string[] = [];
  for (const room of input.rooms) {
    const { data: roomId, error } = await db.rpc("book_room_for_type", {
      p_room_type_id: room.roomTypeId,
    });
    if (error || !roomId) {
      for (const id of bookedRoomIds) {
        await db.from("rooms").update({ status: "available" }).eq("id", id);
      }
      return NextResponse.json(
        { error: "Not enough rooms available of that type right now." },
        { status: 409 }
      );
    }
    bookedRoomIds.push(roomId as string);
  }

  let reference = "";
  let bookingId: string | null = null;
  for (let attempt = 0; attempt < 5 && !bookingId; attempt++) {
    reference = generateBookingReference();
    const { data: inserted, error } = await db
      .from("bookings")
      .insert({
        reference,
        status: input.payment ? "paid" : "pending_payment",
        source: "manual",
        lead_first_name: input.lead.firstName,
        lead_last_name: input.lead.lastName,
        lead_email: input.lead.email || null,
        lead_phone: input.lead.phone,
        lead_address: input.lead.address || null,
        allergies_notes: input.notes?.allergies || null,
        seating_requests: input.notes?.seatingRequests || null,
        accessibility_notes: input.notes?.accessibility || null,
        guest_notes: input.notes?.guestNotes || null,
        subtotal_cents: total.subtotalCents,
        tax_cents: total.taxCents,
        discount_cents: input.discountCents,
        discount_reason: input.discountReason || null,
        total_cents: finalTotalCents,
        tax_mode: settings.tax.mode,
        tax_value: settings.tax.value,
        tax_label: settings.tax.label,
        created_by: admin.id,
      })
      .select("id")
      .single();

    if (!error && inserted) bookingId = (inserted as { id: string }).id;
  }

  if (!bookingId) {
    for (const id of bookedRoomIds) {
      await db.from("rooms").update({ status: "available" }).eq("id", id);
    }
    return NextResponse.json({ error: "Could not create the booking." }, { status: 500 });
  }

  for (let i = 0; i < input.rooms.length; i++) {
    const room = input.rooms[i];
    const roomTotal = total.rooms[i];
    const roomTypeDetails = settings.roomTypeDetails.find(
      (rt) => rt.roomTypeId === room.roomTypeId
    );

    const { data: bookingRoom } = await db
      .from("booking_rooms")
      .insert({
        booking_id: bookingId,
        room_id: bookedRoomIds[i],
        room_type_id: room.roomTypeId,
        room_type_name_snapshot: roomTypeDetails?.name ?? "Room",
        room_price_cents_snapshot: roomTypeDetails?.roomPriceCents ?? 0,
        adult_meal_cents_snapshot: settings.priceTable.adultMealCents,
        child_meal_cents_snapshot: settings.priceTable.childMealCents,
        under2_cents_snapshot: settings.priceTable.under2Cents,
        crib_cents_snapshot: settings.priceTable.cribCents,
        cot_cents_snapshot: settings.priceTable.cotCents,
        adults: room.adults,
        children: room.children,
        under2: room.under2,
        cribs: room.cribs,
        cots: room.cots,
        connecting: room.connecting ?? false,
        subtotal_cents: roomTotal.subtotalCents,
      })
      .select("id")
      .single();

    if (!bookingRoom) continue;

    const details = input.guestDetails[room.localId];
    if (!details) continue;

    const guestRows: {
      booking_room_id: string;
      first_name: string | null;
      last_name: string | null;
      age_category: GuestAgeCategory;
      age: number | null;
    }[] = [
      ...details.adults.map((g) => ({
        booking_room_id: (bookingRoom as { id: string }).id,
        first_name: g.firstName || null,
        last_name: g.lastName || null,
        age_category: "adult" as GuestAgeCategory,
        age: null,
      })),
      ...details.children.map((g) => ({
        booking_room_id: (bookingRoom as { id: string }).id,
        first_name: g.firstName || null,
        last_name: g.lastName || null,
        age_category: "child" as GuestAgeCategory,
        age: g.age,
      })),
      ...details.under2.map((g) => ({
        booking_room_id: (bookingRoom as { id: string }).id,
        first_name: g.firstName || null,
        last_name: g.lastName || null,
        age_category: "under2" as GuestAgeCategory,
        age: g.age,
      })),
    ];

    if (guestRows.length > 0) await db.from("guests").insert(guestRows);
  }

  if (input.payment && input.payment.amountCents > 0) {
    await db.from("payments").insert({
      booking_id: bookingId,
      amount_cents: input.payment.amountCents,
      method: input.payment.method,
      status: "paid",
      note: input.payment.note || null,
      recorded_by: admin.id,
    });

    if (input.payment.amountCents < finalTotalCents) {
      await db.from("bookings").update({ status: "partially_paid" }).eq("id", bookingId);
    }
  }

  await logAdminAction(admin.id, "create_manual_booking", "booking", bookingId, { reference });

  if (input.sendConfirmationEmail) {
    const { sendBookingEmails } = await import("@/lib/email/sendBookingEmails");
    await sendBookingEmails(bookingId).catch((err) =>
      console.error("Failed to send manual booking email", err)
    );
  }

  return NextResponse.json({ reference, bookingId });
}
