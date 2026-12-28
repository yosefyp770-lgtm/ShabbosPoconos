import { afterEach, describe, expect, it, vi } from "vitest";
import { concertCodeFor } from "./concertCode";

vi.mock("server-only", () => ({}));
afterEach(() => vi.unstubAllEnvs());

const paid = { status: "paid", payments: [{ status: "paid", amount_cents: 100 }] };

describe("concertCodeFor", () => {
  it("shows nothing until a code is set", () => {
    vi.stubEnv("CONCERT_COUPON_CODE", "");
    expect(concertCodeFor(paid)).toBeNull();
  });

  it("gives the code only to paid bookings", () => {
    vi.stubEnv("CONCERT_COUPON_CODE", " TEST15 ");
    expect(concertCodeFor(paid)).toBe("TEST15");
    expect(concertCodeFor({ status: "pending_payment", payments: [] })).toBeNull();
    expect(concertCodeFor({ ...paid, status: "cancelled" })).toBeNull();
    expect(
      concertCodeFor({ status: "pending_payment", payments: [{ status: "refunded", amount_cents: 100 }] })
    ).toBeNull();
  });
});
