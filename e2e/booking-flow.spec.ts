import { test, expect } from "@playwright/test";

// This is the end-to-end test called for in the project brief: it drives
// the full public booking flow — rooms, guest details, review — through a
// real Stripe test-mode Checkout payment with Stripe's standard test card,
// and confirms the booking lands as paid on the confirmation page.
//
// It needs a real (test-mode) Supabase project and Stripe account, because
// Stripe Checkout is a hosted page this app redirects to — there is no way
// to fake that redirect and still prove the webhook/paid-booking path
// works end to end. Configure `.env.local` with test-mode
// NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY / STRIPE_SECRET_KEY
// (and run the Stripe CLI's `stripe listen --forward-to
// localhost:3100/api/webhooks/stripe` during the run, with its printed
// signing secret set as STRIPE_WEBHOOK_SECRET) to enable this test.
// Without that configuration the test is skipped rather than failed, so
// `npm run test:e2e` still passes on a machine that hasn't connected those
// services yet.
const liveServicesConfigured =
  Boolean(process.env.STRIPE_SECRET_KEY) &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY) &&
  Boolean(process.env.STRIPE_WEBHOOK_SECRET);

test.skip(
  !liveServicesConfigured,
  "Requires test-mode Supabase + Stripe credentials in .env.local (and `stripe listen` running) — see comment at the top of this file."
);

test("a guest can book a room and pay with Stripe's test card", async ({ page }) => {
  await page.goto("/book");

  // Step 1: Rooms & Guests — accept the default 2 adults / 2 children for
  // the one default room, then continue.
  await expect(page.getByRole("heading", { name: /rooms.*guests/i })).toBeVisible();
  await page.getByRole("button", { name: /continue|next/i }).first().click();

  // Step 2: Your Details.
  await expect(page.getByRole("heading", { name: /your details/i })).toBeVisible();
  await page.getByLabel(/first name/i).first().fill("Test");
  await page.getByLabel(/last name/i).first().fill("Guest");
  await page.getByLabel(/email/i).first().fill("test-guest@example.com");
  await page.getByLabel(/phone/i).first().fill("555-867-5309");
  await page.getByLabel(/address/i).first().fill("1 Test Way, Testville, NY");

  const adultNameInputs = page.locator('input[name*="adult"][name*="firstName"]');
  const adultCount = await adultNameInputs.count().catch(() => 0);
  for (let i = 0; i < adultCount; i++) {
    await adultNameInputs.nth(i).fill(`Adult${i + 1}`);
  }

  await page.getByRole("button", { name: /continue|next/i }).first().click();

  // Step 3: Review & Pay.
  await expect(page.getByRole("heading", { name: /review.*pay/i })).toBeVisible();
  await page.getByLabel(/agree/i).check();

  await Promise.all([
    page.waitForURL(/checkout\.stripe\.com/, { timeout: 15_000 }),
    page.getByRole("button", { name: /pay|checkout/i }).click(),
  ]);

  // Stripe-hosted Checkout page: pay with Stripe's standard test card.
  await page.getByLabel(/email/i).fill("test-guest@example.com");
  const cardFrame = page.frameLocator('iframe[name^="__privateStripeFrame"]').first();
  await cardFrame.getByPlaceholder(/card number/i).fill("4242 4242 4242 4242");
  await cardFrame.getByPlaceholder(/mm.*yy/i).fill("12/34");
  await cardFrame.getByPlaceholder(/cvc/i).fill("123");
  const zipField = cardFrame.getByPlaceholder(/zip|postal/i);
  if (await zipField.isVisible().catch(() => false)) {
    await zipField.fill("18324");
  }

  await Promise.all([
    page.waitForURL(/\/confirmation\//, { timeout: 30_000 }),
    page.getByRole("button", { name: /pay/i }).click(),
  ]);

  // Confirmation page: a reference, the paid amount, and no raw total of $0.
  await expect(page.getByText(/SP-[A-Z0-9]{6}/)).toBeVisible();
  await expect(page.getByText(/\$1,?649/)).toBeVisible();
});
