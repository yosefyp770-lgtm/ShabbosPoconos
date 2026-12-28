import "server-only";

/**
 * The Midwinter Concert coupon, for guests who have paid. Set as
 * CONCERT_COUPON_CODE in Vercel, never here: this code is public on GitHub.
 * Nothing is shown while it's empty.
 */
export function concertCodeFor(booking: {
  status: string;
  payments: { status: string; amount_cents: number }[];
}): string | null {
  const code = (process.env.CONCERT_COUPON_CODE ?? "").trim();
  const paid = booking.payments.some((p) => p.status !== "refunded" && p.amount_cents > 0);
  return code && paid && booking.status !== "cancelled" ? code : null;
}
