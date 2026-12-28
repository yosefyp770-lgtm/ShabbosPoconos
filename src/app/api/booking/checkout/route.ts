import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { EVENT, HOLD_DURATION_MINUTES, PRICE_NOTE } from "@/lib/config";
import { getSiteSettings } from "@/lib/data/priceTable";
import { calculateBookingTotal } from "@/lib/booking/pricing";
import { validateBooking } from "@/lib/booking/limits";
import { BookingDraftSchema } from "@/lib/booking/serverSchema";
import { generateBookingReference } from "@/lib/booking/reference";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase/admin";
import { isLiveKeyLocked, isStripeConfigured, stripeClient } from "@/lib/stripe";
import { isCurrentlyShabbosOrYomTov } from "@/lib/shabbosClock";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import type { GuestAgeCategory } from "@/lib/supabase/types";

export async function POST(req: Request) {
  const { ok: withinRate } = rateLimit(`checkout:${clientIp(req)}`, {
    limit: 10,
    windowMs: 60_000,
  });
  if (!withinRate) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = BookingDraftSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Some information is missing or invalid. Please review and try again." },
      { status: 400 }
    );
  }
  const draft = parsed.data;

  if (!draft.agreedToTerms) {
    return NextResponse.json(
      { error: "Please agree to the Terms & Cancellation Policy." },
      { status: 400 }
    );
  }

  const settings = await getSiteSettings();

  if (!settings.bookingsOpen) {
    return NextResponse.json(
      { error: "Bookings are currently closed. Please join the waitlist on the booking page." },
      { status: 403 }
    );
  }

  if (isCurrentlyShabbosOrYomTov()) {
    return NextResponse.json(
      {
        error:
          "New bookings and payments pause for Shabbos and Yom Tov. Please come back after, or text or WhatsApp us at " +
          EVENT.phone +
          ".",
      },
      { status: 403 }
    );
  }

  const limitIssues = validateBooking(draft.rooms);
  if (limitIssues.length > 0) {
    return NextResponse.json(
      { error: limitIssues[0].message },
      { status: 400 }
    );
  }

  // The browser's total is never trusted — recompute from current database prices.
  const total = calculateBookingTotal(draft.rooms, settings.priceTable, settings.tax);

  if (isLiveKeyLocked()) {
    return NextResponse.json(
      { error: `Online payment isn't open yet. Please text or WhatsApp us at ${EVENT.phone}.` },
      { status: 503 }
    );
  }

  if (!isSupabaseConfigured() || !isStripeConfigured()) {
    return NextResponse.json(
      {
        error:
          "This site isn't connected to a database and payment processor yet. The organizer needs to finish setup — see the README.",
      },
      { status: 503 }
    );
  }

  const db = supabaseAdmin();
  const sessionToken = randomUUID();
  // The hold outlives the Stripe session by 5 minutes, so a last-second
  // payment can't land after its room has been released.
  const expiresAt = new Date(
    Date.now() + (HOLD_DURATION_MINUTES + 5) * 60_000
  ).toISOString();

  // --- Step 1: hold one physical room per requested room, atomically. ---
  const heldRoomIds: string[] = [];
  for (const room of draft.rooms) {
    const { data: roomId, error } = await db.rpc("hold_room_for_type", {
      p_room_type_id: room.roomTypeId,
      p_session_token: sessionToken,
      p_expires_at: expiresAt,
    });

    if (error || !roomId) {
      for (const id of heldRoomIds) {
        await db.rpc("release_room_hold", { p_room_id: id });
      }
      return NextResponse.json(
        {
          error:
            "Sorry — we no longer have enough rooms available for this booking. Please reduce the number of rooms, or text or WhatsApp us at " +
            EVENT.phone +
            ".",
        },
        { status: 409 }
      );
    }
    heldRoomIds.push(roomId as string);
  }

  // --- Step 2: create the booking + booking_rooms + guests rows. ---
  let reference = "";
  let bookingId: string | null = null;
  for (let attempt = 0; attempt < 5 && !bookingId; attempt++) {
    reference = generateBookingReference();
    const { data: inserted, error } = await db
      .from("bookings")
      .insert({
        reference,
        status: "pending_payment",
        source: "website",
        lead_first_name: draft.lead.firstName,
        lead_last_name: draft.lead.lastName,
        lead_email: draft.lead.email,
        lead_phone: draft.lead.phone,
        lead_address: draft.lead.address,
        allergies_notes: draft.notes.allergies || null,
        seating_requests: draft.notes.seatingRequests || null,
        accessibility_notes: draft.notes.accessibility || null,
        guest_notes: draft.notes.guestNotes || null,
        agreed_to_terms_at: new Date().toISOString(),
        subtotal_cents: total.subtotalCents,
        tax_cents: total.taxCents,
        total_cents: total.totalCents,
        tax_mode: settings.tax.mode,
        tax_value: settings.tax.value,
        tax_label: settings.tax.label,
      })
      .select("id")
      .single();

    if (!error && inserted) bookingId = (inserted as { id: string }).id;
    else if (error && !String(error.message).includes("duplicate")) {
      for (const id of heldRoomIds) await db.rpc("release_room_hold", { p_room_id: id });
      return NextResponse.json(
        { error: "Something went wrong creating your booking. Please try again." },
        { status: 500 }
      );
    }
  }

  if (!bookingId) {
    for (const id of heldRoomIds) await db.rpc("release_room_hold", { p_room_id: id });
    return NextResponse.json(
      { error: "Something went wrong creating your booking. Please try again." },
      { status: 500 }
    );
  }

  const leadRoomIndex = draft.rooms.findIndex((r) => r.adults > 0);
  for (let i = 0; i < draft.rooms.length; i++) {
    const room = draft.rooms[i];
    const roomTotal = total.rooms[i];
    const roomTypeDetails = settings.roomTypeDetails.find(
      (rt) => rt.roomTypeId === room.roomTypeId
    );

    const { data: bookingRoom, error: brError } = await db
      .from("booking_rooms")
      .insert({
        booking_id: bookingId,
        room_id: heldRoomIds[i],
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

    if (brError || !bookingRoom) continue;

    const details = draft.guestDetails[room.localId];
    if (!details) continue;

    const guestRows: {
      booking_room_id: string;
      first_name: string | null;
      last_name: string | null;
      age_category: GuestAgeCategory;
      age: number | null;
    }[] = [
      // Only the lead guest is named, so they are the first adult listed.
      ...details.adults.map((g, n) => ({
        booking_room_id: (bookingRoom as { id: string }).id,
        first_name: g.firstName || (i === leadRoomIndex && n === 0 ? draft.lead.firstName : null),
        last_name: g.lastName || (i === leadRoomIndex && n === 0 ? draft.lead.lastName : null),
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

    if (guestRows.length > 0) {
      await db.from("guests").insert(guestRows);
    }
  }

  // --- Step 3: create the Stripe Checkout session. ---
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL ||
    req.headers.get("origin") ||
    `https://${req.headers.get("host")}`;

  const amountDueNowCents =
    settings.paymentMode === "deposit"
      ? Math.min(settings.depositAmountCents * draft.rooms.length, total.totalCents)
      : total.totalCents;

  // In full, the fee gets its own line on Stripe's page and receipt.
  const feeCents = settings.paymentMode === "deposit" ? 0 : total.taxCents;

  try {
    const stripe = stripeClient();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: draft.lead.email,
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `${EVENT.name} — Booking ${reference}`,
              description:
                settings.paymentMode === "deposit"
                  ? `Deposit for ${draft.rooms.length} room(s). Balance due later.`
                  : `${draft.rooms.length} room(s), ${EVENT.dateRangeGregorian}. ${PRICE_NOTE}`,
            },
            unit_amount: amountDueNowCents - feeCents,
          },
          quantity: 1,
        },
        ...(feeCents > 0
          ? [
              {
                price_data: {
                  currency: "usd",
                  product_data: { name: settings.tax.label },
                  unit_amount: feeCents,
                },
                quantity: 1,
              },
            ]
          : []),
      ],
      success_url: `${origin}/confirmation/${reference}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/book`,
      expires_at: Math.floor(Date.now() / 1000) + HOLD_DURATION_MINUTES * 60,
      metadata: { booking_id: bookingId, reference },
    });

    await db
      .from("bookings")
      .update({ stripe_checkout_session_id: session.id })
      .eq("id", bookingId);

    await db.rpc("attach_checkout_session_to_holds", {
      p_room_ids: heldRoomIds,
      p_session_id: session.id,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Could not start Stripe checkout", err);
    for (const id of heldRoomIds) await db.rpc("release_room_hold", { p_room_id: id });
    await db.from("bookings").delete().eq("id", bookingId);
    return NextResponse.json(
      { error: "We couldn't start checkout. Please try again." },
      { status: 500 }
    );
  }
}
