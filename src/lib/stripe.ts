import "server-only";
import Stripe from "stripe";

let cached: Stripe | null = null;

function secretKey(): string {
  return (process.env.STRIPE_SECRET_KEY ?? "").trim();
}

/**
 * A live key charges real cards, so it stays unusable until the site is
 * deliberately opened by setting ALLOW_LIVE_PAYMENTS=true.
 */
export function isLiveKeyLocked(): boolean {
  return (
    /^(sk|rk)_live_/.test(secretKey()) &&
    (process.env.ALLOW_LIVE_PAYMENTS ?? "").trim() !== "true"
  );
}

export function isStripeConfigured(): boolean {
  return secretKey() !== "" && !isLiveKeyLocked();
}

export function stripeClient(): Stripe {
  if (!secretKey()) {
    throw new Error("Stripe is not configured. Set STRIPE_SECRET_KEY.");
  }
  if (isLiveKeyLocked()) {
    throw new Error(
      "STRIPE_SECRET_KEY is a live key. Set ALLOW_LIVE_PAYMENTS=true to take real payments."
    );
  }
  if (!cached) {
    cached = new Stripe(secretKey(), {
      apiVersion: "2026-12-16.endive",
    });
  }
  return cached;
}
