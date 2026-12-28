import { test, expect } from "@playwright/test";

test("the concert banner opens the ticket page", async ({ page }) => {
  await page.goto("/");
  const link = page.getByRole("link", { name: /Midwinter Concert/ });
  await expect(link).toHaveAttribute(
    "href",
    "https://www.tickettailor.com/events/poconosmikvah/2535888"
  );
  await expect(link).toHaveAttribute("target", "_blank");
});
