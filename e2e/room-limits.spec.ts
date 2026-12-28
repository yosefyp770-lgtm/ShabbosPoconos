import { test, expect, type Page } from "@playwright/test";

const button = (page: Page, name: RegExp) => page.getByRole("button", { name });

test("a room starts empty, and Continue asks for a guest", async ({ page }) => {
  await page.goto("/book");
  for (const who of [/^Decrease Adults/, /^Decrease Children/, /^Decrease Under 2/]) {
    await expect(button(page, who)).toBeDisabled();
  }
  const ask = page.getByText("Add at least one adult or child to this room.");
  await expect(ask).toBeHidden();
  await page.screenshot({ path: `test-results/empty-${test.info().project.name}.png` });
  await button(page, /^Continue$/).click();
  await expect(ask).toBeVisible();
  await button(page, /^Increase Adults/).click();
  await expect(ask).toBeHidden();
});

test("a room takes any 4 adults and children, plus any number of babies", async ({ page }) => {
  await page.goto("/book");
  await button(page, /^Increase Adults/).click();
  for (let i = 0; i < 3; i++) await button(page, /^Increase Children/).click();
  await expect(button(page, /^Increase Adults/)).toBeDisabled();
  await expect(button(page, /^Increase Children/)).toBeDisabled();
  for (let i = 0; i < 5; i++) await button(page, /^Increase Under 2/).click();

  // A room needs no adult, and then takes 6 children.
  await button(page, /^Decrease Adults/).click();
  for (let i = 0; i < 3; i++) await button(page, /^Increase Children/).click();
  await expect(button(page, /^Increase Children/)).toBeDisabled();
  await expect(button(page, /^Increase Adults/)).toBeDisabled();
  await button(page, /^Continue$/).click();
  await expect(page.getByRole("heading", { name: /your details/i })).toBeVisible();
});

test("two connecting rooms can be requested once there are two rooms", async ({ page }) => {
  await page.goto("/book");
  const ask = page.getByRole("checkbox", { name: /connecting rooms/i });
  await expect(ask).toBeHidden();
  await page.getByRole("button", { name: "+ Add Another Room" }).click();
  await ask.check();
  await expect(page.getByLabel("Which two rooms?")).toBeHidden();
  await page.getByRole("button", { name: "+ Add Another Room" }).click();
  await page.getByLabel("Which two rooms?").selectOption("Room 2 and Room 3");
  await ask.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `test-results/connecting-${test.info().project.name}.png` });

  for (let i = 0; i < 3; i++) await button(page, /^Increase Adults/).nth(i).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel(/first name/i).fill("Test");
  await page.getByLabel(/last name/i).fill("Guest");
  await page.getByLabel(/email/i).fill("test@example.com");
  await page.getByLabel(/phone/i).fill("201-555-0100");
  await page.getByLabel(/address/i).first().fill("1 Main St, Lakewood, NJ 08701");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /continue|review/i }).click();
  await expect(page.getByRole("heading", { name: /review/i })).toBeVisible();
  await expect(page.getByText("connecting room requested")).toHaveCount(2);
});
