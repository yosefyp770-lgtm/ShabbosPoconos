import { NextResponse } from "next/server";
import Stripe from "stripe";
import { stripeClient } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { PAYMENT_MODE } from "@/lib/config";

export const runtime = "nodejs";

async function markPaidAndReleaseHolds(
  db: ReturnType<typeof supabaseAdmin>,
  bookingId: string,
  stripeSessionId: string,
  amountReceivedCents: number,
  paymentIntentId: string | null
) {
  const { data: holds } = await db
    .from("room_holds")
    .select("room_id")
    .eq("stripe_checkout_session_id", stripeSessionId);

  const { data: bookingRooms } = await db
    .from("booking_rooms")
    .select("room_id")
    .eq("booking_id", bookingId);

  const roomIds = (bookingRooms ?? [])
    .map((br: { room_id: string | null }) => br.room_id)
    .filter((id: string | null): id is string => Boolean(id));

  let anyFlagged = false;

  for (const roomId of roomIds) {
    const { data: room } = await db.from("rooms").select("status").eq("id", roomId).single();
    const status = (room as { status: string } | null)?.status;

    if (status === "on_hold") {
      await db.from("rooms").update({ status: "booked" }).eq("id", roomId);
    } else if (status !== "booked") {
      // The hold expired (or the room was reassigned) before payment came
      // through. Don't touch the room — surface this for a human instead.
      anyFlagged = true;
    }
  }

  await db.from("room_holds").delete().in(
    "room_id",
    (holds ?? []).map((h: { room_id: string }) => h.room_id)
  );

  const paymentStatus = anyFlagged
    ? "flagged"
    : PAYMENT_MODE === "deposit"
    ? "partially_paid"
    : "paid";

  await db
    .from("bookings")
    .update({
      status: paymentStatus,
      flagged_reason: anyFlagged
        ? "Payment completed after a room hold expired or was reassigned. Confirm the room assignment manually."
        : null,
    })
    .eq("id", bookingId);

  await db.from("payments").insert({
    booking_id: bookingId,
    amount_cents: amountReceivedCents,
    method: "card",
    status: "paid",
    stripe_payment_intent_id: paymentIntentId,
  });

  if (anyFlagged) {
    await db.from("payment_flags").insert({
      stripe_checkout_session_id: stripeSessionId,
      reason: "Payment completed after room hold expired or was reassigned.",
      raw_event: { booking_id: bookingId },
    });
  }

  return { anyFlagged };
}

export async function POST(req: Request) {
  const signature = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  const rawBody = await req.text();
  let event: Stripe.Event;

  try {
    event = stripeClient().webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const db = supabaseAdmin();

  // Idempotency: claim this event id before doing anything else. If another
  // delivery already claimed it, this insert fails and we return 200 as a
  // no-op, so a retried webhook never double-processes a payment.
  const { error: claimError } = await db
    .from("stripe_webhook_events")
    .insert({ id: event.id, type: event.type });

  if (claimError) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const bookingId = session.metadata?.booking_id;
      if (bookingId) {
        const { anyFlagged } = await markPaidAndReleaseHolds(
          db,
          bookingId,
          session.id,
          session.amount_total ?? 0,
          typeof session.payment_intent === "string" ? session.payment_intent : null
        );

        const { sendBookingEmails } = await import("@/lib/email/sendBookingEmails");
        await sendBookingEmails(bookingId, { flagged: anyFlagged }).catch((err) =>
          console.error("Failed to send booking emails", err)
        );
      }
    }

    if (event.type === "checkout.session.expired") {
      const session = event.data.object as Stripe.Checkout.Session;
      const bookingId = session.metadata?.booking_id;

      const { data: holds } = await db
        .from("room_holds")
        .select("room_id")
        .eq("stripe_checkout_session_id", session.id);

      for (const hold of holds ?? []) {
        await db.rpc("release_room_hold", { p_room_id: (hold as { room_id: string }).room_id });
      }

      if (bookingId) {
        await db
          .from("bookings")
          .update({ status: "cancelled" })
          .eq("id", bookingId)
          .eq("status", "pending_payment");
      }
    }

    await db
      .from("stripe_webhook_events")
      .update({ processed_at: new Date().toISOString() })
      .eq("id", event.id);

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Stripe webhook processing error", err);
    // Un-claim the event so Stripe's retry can reprocess it — otherwise a
    // transient failure here would be mistaken for an already-handled event.
    await db.from("stripe_webhook_events").delete().eq("id", event.id);
    return NextResponse.json({ error: "Processing error" }, { status: 500 });
  }
}
