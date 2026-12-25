import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";

// Load the same env vars `next dev`/`next build` would, so the E2E test
// file (running in Playwright's own Node process) can see STRIPE_SECRET_KEY
// etc. and decide whether to run the live-payment test or skip it.
dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

const PORT = process.env.PLAYWRIGHT_PORT || "3100";
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "html",
  use: {
    baseURL,
    trace: "retain-on-failure",
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
      args: process.env.PLAYWRIGHT_CHROMIUM_PATH ? ["--no-sandbox"] : [],
    },
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      // A Chromium-based mobile viewport rather than devices["iPhone 13"]
      // (WebKit), since only Chromium ships in this project's dev/CI image.
      name: "mobile-chrome",
      use: { ...devices["Pixel 5"] },
    },
  ],
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
