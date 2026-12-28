"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getAdminUser, logAdminAction } from "@/lib/admin/auth";
import { halfRefundCents, isHalfRefundOpen, keptCents } from "@/lib/booking/refunds";
import { stripeClient, isStripeConfigured } from "@/lib/stripe";

export async function updateLeadFields(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) throw new Error("Not authorized");

  const bookingId = String(formData.get("bookingId"));
  const db = supabaseAdmin();

  await db
    .from("bookings")
    .update({
      lead_phone: String(formData.get("phone") || ""),
      lead_email: String(formData.get("email") || "") || null,
      lead_address: String(formData.get("address") || "") || null,
      private_notes: String(formData.get("privateNotes") || "") || null,
    })
    .eq("id", bookingId);

  await logAdminAction(admin.id, "update_booking_lead", "booking", bookingId);
  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath("/admin/bookings");
}

export async function assignRoomNumber(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) throw new Error("Not authorized");

  const bookingId = String(formData.get("bookingId"));
  const bookingRoomId = String(formData.get("bookingRoomId"));
  const newRoomId = String(formData.get("roomId"));

  const db = supabaseAdmin();

  const { data: currentBR } = await db
    .from("booking_rooms")
    .select("room_id")
    .eq("id", bookingRoomId)
    .maybeSingle()
    .returns<{ room_id: string | null }[]>();

  const oldRoomId = (currentBR as unknown as { room_id: string | null } | null)?.room_id;

  if (oldRoomId && oldRoomId !== newRoomId) {
    await db.from("rooms").update({ status: "available" }).eq("id", oldRoomId);
  }
  await db.from("rooms").update({ status: "booked" }).eq("id", newRoomId);
  await db.from("booking_rooms").update({ room_id: newRoomId }).eq("id", bookingRoomId);

  await logAdminAction(admin.id, "assign_room", "booking_room", bookingRoomId, { newRoomId });
  revalidatePath(`/admin/bookings/${bookingId}`);
}

/** Sets paid / partially paid / unpaid from the payments that still stand. */
async function updatePaidStatus(bookingId: string) {
  const db = supabaseAdmin();
  const { data: booking } = await db
    .from("bookings")
    .select("total_cents, status")
    .eq("id", bookingId)
    .maybeSingle()
    .returns<{ total_cents: number; status: string }[]>();

  const { data: payments } = await db
    .from("payments")
    .select("amount_cents, refunded_cents, status")
    .eq("booking_id", bookingId)
    .returns<{ amount_cents: number; refunded_cents: number; status: string }[]>();

  const totalPaid = (payments ?? []).reduce((s, p) => s + keptCents(p), 0);
  const b = booking as unknown as { total_cents: number; status: string } | null;

  if (b && b.status !== "cancelled") {
    await db
      .from("bookings")
      .update({
        status:
          totalPaid >= b.total_cents
            ? "paid"
            : totalPaid > 0
              ? "partially_paid"
              : "pending_payment",
      })
      .eq("id", bookingId);
  }
}

export async function recordPayment(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) throw new Error("Not authorized");

  const bookingId = String(formData.get("bookingId"));
  const amountCents = Math.round(Number(formData.get("amount")) * 100);
  const method = String(formData.get("method"));
  const note = String(formData.get("note") || "");

  const db = supabaseAdmin();
  await db.from("payments").insert({
    booking_id: bookingId,
    amount_cents: amountCents,
    method,
    status: "paid",
    note: note || null,
    recorded_by: admin.id,
  });

  await updatePaidStatus(bookingId);

  await logAdminAction(admin.id, "record_payment", "booking", bookingId, { amountCents, method });
  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath("/admin/bookings");
}

export async function cancelBooking(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) throw new Error("Not authorized");

  const bookingId = String(formData.get("bookingId"));
  const db = supabaseAdmin();

  const { data: bookingRooms } = await db
    .from("booking_rooms")
    .select("room_id")
    .eq("booking_id", bookingId)
    .returns<{ room_id: string | null }[]>();

  for (const br of bookingRooms ?? []) {
    if (br.room_id) await db.from("rooms").update({ status: "available" }).eq("id", br.room_id);
  }

  await db.from("bookings").update({ status: "cancelled" }).eq("id", bookingId);
  await logAdminAction(admin.id, "cancel_booking", "booking", bookingId);
  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath("/admin/bookings");
  revalidatePath("/admin/rooms");
}

export async function resendConfirmationEmail(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) throw new Error("Not authorized");

  const bookingId = String(formData.get("bookingId"));
  const { sendBookingEmails } = await import("@/lib/email/sendBookingEmails");
  await sendBookingEmails(bookingId);

  await logAdminAction(admin.id, "resend_confirmation_email", "booking", bookingId);
  revalidatePath(`/admin/bookings/${bookingId}`);
}

export async function refundPayment(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) throw new Error("Not authorized");
  if (!isStripeConfigured()) throw new Error("Stripe is not configured.");

  const bookingId = String(formData.get("bookingId"));
  const paymentId = String(formData.get("paymentId"));
  const half = formData.get("portion") === "half";
  if (half && !isHalfRefundOpen()) {
    throw new Error("The 50% refund period has ended.");
  }

  const db = supabaseAdmin();
  const { data: payment } = await db
    .from("payments")
    .select("*")
    .eq("id", paymentId)
    .eq("booking_id", bookingId)
    .maybeSingle()
    .returns<{ id: string; status: string; stripe_payment_intent_id: string | null; amount_cents: number }[]>();

  const p = payment as unknown as {
    id: string;
    status: string;
    stripe_payment_intent_id: string | null;
    amount_cents: number;
  } | null;

  if (!p?.stripe_payment_intent_id) {
    throw new Error("This payment has no associated Stripe charge to refund.");
  }

  if (p.status !== "paid") {
    throw new Error("This payment was already refunded.");
  }

  const refundedCents = half ? halfRefundCents(p.amount_cents) : p.amount_cents;
  const stripe = stripeClient();
  // The key makes a repeated click return the same refund, never a second one.
  const refund = await stripe.refunds.create(
    { payment_intent: p.stripe_payment_intent_id, amount: refundedCents },
    { idempotencyKey: `refund-${half ? "half" : "full"}-${paymentId}` }
  );

  const { error } = await db
    .from("payments")
    .update({
      status: half ? "partially_refunded" : "refunded",
      refunded_cents: refundedCents,
      stripe_refund_id: refund.id,
    })
    .eq("id", paymentId);
  if (error) throw new Error(`Refund ${refund.id} went through but wasn't recorded.`);
  await updatePaidStatus(bookingId);

  await logAdminAction(admin.id, "refund_payment", "payment", paymentId, {
    refundId: refund.id,
    refundedCents,
  });
  revalidatePath(`/admin/bookings/${bookingId}`);
}
