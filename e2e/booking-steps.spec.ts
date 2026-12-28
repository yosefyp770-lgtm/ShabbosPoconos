import { test, expect, type Page } from "@playwright/test";

// Moving back through the booking: step numbers, the browser's back button
// (which is what a phone's back swipe triggers), and refreshes.

const heading = (page: Page, name: RegExp) => page.getByRole("heading", { level: 1, name });
const rooms = (page: Page) => heading(page, /rooms & guests/i);
const details = (page: Page) => heading(page, /your details/i);
const review = (page: Page) => heading(page, /review & pay/i);
const next = (page: Page) => page.getByRole("button", { name: "Continue" }).click();

async function toReview(page: Page) {
  await page.goto("/");
  await page.getByRole("link", { name: /book/i }).filter({ visible: true }).first().click();
  await expect(rooms(page)).toBeVisible();
  await page.getByRole("button", { name: /^Increase Adults/ }).click();
  await next(page);
  await expect(details(page)).toBeVisible();
  await page.getByLabel("First name").fill("Test");
  await page.getByLabel("Last name").fill("Guest");
  await page.getByLabel("Email").fill("guest@example.com");
  await page.getByLabel("Mobile phone").fill("201-555-0100");
  await page.getByLabel("Home address").fill("1 Main Street");
  await next(page);
  await expect(review(page)).toBeVisible();
}

test("the back button moves one step at a time, then leaves the booking", async ({ page }) => {
  await toReview(page);
  await page.goBack();
  await expect(details(page)).toBeVisible();
  await expect(page.getByLabel("First name")).toHaveValue("Test");
  await page.goBack();
  await expect(rooms(page)).toBeVisible();
  await expect(page).toHaveURL(/\/book$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
});

test("step numbers go back to any earlier step", async ({ page }) => {
  await toReview(page);
  await page.getByRole("button", { name: /back to step 2/i }).click();
  await expect(details(page)).toBeVisible();
  await expect(page.getByRole("button", { name: /back to step 3/i })).toHaveCount(0);
  await next(page);
  await expect(review(page)).toBeVisible();
  await page.getByRole("button", { name: /back to step 1/i }).click();
  await expect(rooms(page)).toBeVisible();
  // Still step 1 in the browser's history too: back leaves the booking.
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
});

test("the Back button on the page and the browser's back button agree", async ({ page }) => {
  await toReview(page);
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(details(page)).toBeVisible();
  await page.goBack();
  await expect(rooms(page)).toBeVisible();
});

test("back still works after a refresh and after returning later", async ({ page, context }) => {
  await toReview(page);
  await page.reload();
  await expect(review(page)).toBeVisible();
  await page.goBack();
  await expect(details(page)).toBeVisible();
  await next(page);
  await expect(review(page)).toBeVisible();

  const later = await context.newPage();
  await later.goto("/book");
  await expect(review(later)).toBeVisible();
  await later.goBack();
  await expect(details(later)).toBeVisible();
  await later.goBack();
  await expect(rooms(later)).toBeVisible();
});

test("the header's Book Now link doesn't confuse the steps", async ({ page }) => {
  await toReview(page);
  await page.getByRole("banner").getByRole("link", { name: /book now/i }).click();
  await expect(review(page)).toBeVisible();
  await page.getByRole("button", { name: /back to step 1/i }).click();
  await expect(rooms(page)).toBeVisible();
});

test("forward can't skip a step whose details were removed", async ({ page }) => {
  await toReview(page);
  await page.goBack();
  await page.getByLabel("Email").fill("");
  await page.goForward();
  await expect(details(page)).toBeVisible();
  await page.goBack();
  await expect(rooms(page)).toBeVisible();
});
