import { describe, expect, it } from "vitest";
import { halfRefundCents, isHalfRefundOpen, keptCents } from "./refunds";

describe("half refunds", () => {
  it("closes at midnight New York time after January 21", () => {
    expect(isHalfRefundOpen(new Date("2027-01-22T04:59:59Z"))).toBe(true);
    expect(isHalfRefundOpen(new Date("2027-01-22T05:00:00Z"))).toBe(false);
    expect(isHalfRefundOpen(new Date("2027-01-29T17:00:00Z"))).toBe(false);
  });

  it("is half of the payment", () => {
    expect(halfRefundCents(104900)).toBe(52450);
  });

  it("counts only the money kept", () => {
    expect(keptCents({ status: "paid", amount_cents: 100, refunded_cents: 0 })).toBe(100);
    expect(keptCents({ status: "partially_refunded", amount_cents: 100, refunded_cents: 50 })).toBe(50);
    expect(keptCents({ status: "refunded", amount_cents: 100, refunded_cents: 100 })).toBe(0);
  });
});
