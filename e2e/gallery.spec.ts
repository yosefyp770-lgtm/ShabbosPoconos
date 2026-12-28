import { test, expect } from "@playwright/test";

test("a photo enlarges, moves with the arrows, and closes with Escape", async ({ page }) => {
  await page.goto("/gallery");
  await page.getByRole("button", { name: /enlarge photo/i }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText(/^1 of/);
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toContainText(/^2 of/);
  await dialog.getByRole("button", { name: "Previous photo" }).click();
  await dialog.getByRole("button", { name: "Previous photo" }).click();
  await expect(dialog).toContainText(/^13 of 13/);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/gallery$/);
});

test("going back closes the photo and stays on the gallery", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "See the gallery" }).click();
  await page.getByRole("button", { name: /enlarge photo/i }).nth(3).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("heading", { name: "Gallery", level: 1 })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
});

test("the tour video starts from the play button", async ({ page, request }) => {
  await page.goto("/gallery");
  await page.getByRole("button", { name: "Play the video tour" }).click();
  await expect(page.locator("video")).toHaveJSProperty("paused", false);
  await expect(page.locator("video")).toHaveAttribute("controls");
  const res = await request.get("/video/bushkill-inn-video-tour.mp4", {
    headers: { Range: "bytes=0-99" },
  });
  expect(res.status()).toBe(206);
});
