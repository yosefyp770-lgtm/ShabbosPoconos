import Link from "next/link";
import { notFound } from "next/navigation";
import { EVENT } from "@/lib/config";
import { getBookingByReference } from "@/lib/data/booking";
import { formatCents } from "@/lib/booking/pricing";

export const dynamic = "force-dynamic";

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const booking = await getBookingByReference(reference.toUpperCase());

  if (!booking) notFound();

  const isPaid = booking.status === "paid" || booking.status === "flagged";
  const isPartial = booking.status === "partially_paid";
  const totalPaid = booking.payments.reduce((sum, p) => sum + p.amount_cents, 0);
  const balanceDue = Math.max(0, booking.total_cents - totalPaid);

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16">
      {isPaid || isPartial ? (
        <>
          <p className="label text-xs text-gold-dark text-center mb-2">
            Booking Confirmed
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-navy text-center mb-1">
            Thank You, {booking.lead_first_name}!
          </h1>
          <p className="text-center text-navy/60 mb-8">
            We can&apos;t wait to see you at {EVENT.name}.
          </p>
        </>
      ) : (
        <>
          <h1 className="font-display text-3xl text-navy text-center mb-2">
            Finishing Up&hellip;
          </h1>
          <p className="text-center text-navy/60 mb-8">
            We&apos;re confirming your payment — this usually takes just a
            moment. Refresh this page shortly, or check your email for
            confirmation.
          </p>
        </>
      )}

      <div className="border border-gold/30 rounded-sm bg-white/50 p-6 mb-6 text-center">
        <p className="label text-xs text-navy/50">Booking Reference</p>
        <p className="font-display text-2xl text-navy tracking-wide">
          {booking.reference}
        </p>
      </div>

      {booking.booking_rooms.map((room, i) => (
        <div key={room.id} className="border border-gold/30 rounded-sm bg-white/50 p-6 mb-4">
          <h2 className="font-display text-lg text-navy mb-2">
            Room {i + 1}: {room.room_type_name_snapshot}
          </h2>
          <p className="text-sm text-navy/70">
            {room.adults} adult{room.adults === 1 ? "" : "s"}
            {room.children > 0 ? `, ${room.children} child${room.children === 1 ? "" : "ren"}` : ""}
            {room.under2 > 0 ? `, ${room.under2} under 2` : ""}
            {room.cribs > 0 ? `, ${room.cribs} crib${room.cribs === 1 ? "" : "s"}` : ""}
            {room.cots > 0 ? `, ${room.cots} cot${room.cots === 1 ? "" : "s"}` : ""}
          </p>
          <p className="text-sm text-navy/70 mt-1">{formatCents(room.subtotal_cents)}</p>
        </div>
      ))}

      <div className="border border-gold/30 rounded-sm bg-white/50 p-6 mb-8">
        <div className="flex justify-between text-navy/80 text-sm mb-1">
          <span>Total</span>
          <span>{formatCents(booking.total_cents)}</span>
        </div>
        <div className="flex justify-between text-navy/80 text-sm mb-1">
          <span>Amount Paid</span>
          <span>{formatCents(totalPaid)}</span>
        </div>
        {balanceDue > 0 && (
          <div className="flex justify-between font-semibold text-navy text-sm">
            <span>Balance Due</span>
            <span>{formatCents(balanceDue)}</span>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <a
          href="/api/calendar"
          className="label text-sm bg-gold text-navy font-semibold px-8 py-4 rounded-sm hover:bg-gold-soft transition-colors min-h-11 flex items-center justify-center"
        >
          Add to Calendar
        </a>
        <Link
          href="/"
          className="label text-sm border border-gold text-navy px-8 py-4 rounded-sm hover:bg-gold/10 min-h-11 flex items-center justify-center"
        >
          Back to Home
        </Link>
      </div>

      <p className="text-center text-sm text-navy/60 mt-10">
        Questions about your booking? Contact us at{" "}
        <a href={EVENT.phoneHref} className="underline underline-offset-4">
          {EVENT.phone}
        </a>{" "}
        or{" "}
        <a href={EVENT.emailHref} className="underline underline-offset-4">
          {EVENT.email}
        </a>
        .
      </p>
    </div>
  );
}
