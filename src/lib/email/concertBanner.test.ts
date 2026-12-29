import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { guestConfirmationEmail } from "./templates";

afterEach(() => vi.unstubAllEnvs());

const booking = {
  status: "paid", reference: "SP-TEST", lead_first_name: "Test",
  total_cents: 103000, tax_cents: 3000, tax_label: "Booking fee",
  payments: [{ status: "paid", amount_cents: 103000, refunded_cents: 0 }],
  booking_rooms: [],
};

describe("guest confirmation email", () => {
  it("ends with the concert banner and code once paid", () => {
    vi.stubEnv("CONCERT_COUPON_CODE", "TEST15");
    expect(guestConfirmationEmail(booking as never, false).html).toContain("TEST15");
    const unpaid = { ...booking, status: "pending_payment", payments: [] };
    expect(guestConfirmationEmail(unpaid as never, false).html).not.toContain("TEST15");
  });
  it("shows the booking fee only when there is one", () => {
    expect(guestConfirmationEmail(booking as never, false).html).toContain("Booking fee");
    expect(guestConfirmationEmail({ ...booking, tax_cents: 0 } as never, false).html).not.toContain("Booking fee");
  });
});
