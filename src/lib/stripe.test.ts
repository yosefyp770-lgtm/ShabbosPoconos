import { afterEach, describe, expect, it, vi } from "vitest";
import { isLiveKeyLocked, isStripeConfigured, stripeClient } from "./stripe";

vi.mock("server-only", () => ({}));
afterEach(() => vi.unstubAllEnvs());

describe("live payment lock", () => {
  it("works with a test key", () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_123");
    expect(isStripeConfigured()).toBe(true);
  });

  it.each(["sk_live_123", "rk_live_123", " sk_live_123"])("refuses %s until opened", (key) => {
    vi.stubEnv("STRIPE_SECRET_KEY", key);
    expect(isLiveKeyLocked()).toBe(true);
    expect(isStripeConfigured()).toBe(false);
    expect(() => stripeClient()).toThrow(/ALLOW_LIVE_PAYMENTS/);
    vi.stubEnv("ALLOW_LIVE_PAYMENTS", "true");
    expect(isStripeConfigured()).toBe(true);
  });
});
