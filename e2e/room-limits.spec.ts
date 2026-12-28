import { test, expect } from "@playwright/test";

test("a room takes any 4 adults and children, plus any number of babies", async ({ page }) => {
  await page.goto("/book");
  const button = (name: RegExp) => page.getByRole("button", { name });
  await expect(button(/^Increase Adults/)).toBeDisabled();
  await expect(button(/^Increase Children/)).toBeDisabled();
  for (let i = 0; i < 5; i++) await button(/^Increase Under 2/).click();

  // Swap both adults for children: a room needs no adult.
  await button(/^Decrease Adults/).click();
  await button(/^Decrease Adults/).click();
  await button(/^Increase Children/).click();
  await button(/^Increase Children/).click();
  await expect(button(/^Increase Children/)).toBeDisabled();
  await expect(button(/^Decrease Adults/)).toBeDisabled();
  await button(/^Continue$/).click();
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
