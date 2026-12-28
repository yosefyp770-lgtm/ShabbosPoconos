import { LAST_REFUND_DAY } from "@/lib/config";

/** What we still hold of a payment after any refund. */
export function keptCents(p: { status: string; amount_cents: number; refunded_cents: number }) {
  return p.status === "refunded" ? 0 : p.amount_cents - p.refunded_cents;
}

export function halfRefundCents(amountCents: number) {
  return Math.round(amountCents / 2);
}

/** The 50% refund runs through the end of the last refund day, New York time. */
export function isHalfRefundOpen(now: Date = new Date()) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return today <= LAST_REFUND_DAY;
}
