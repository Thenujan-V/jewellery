import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PW_PORT ?? 3100);
const baseURL = process.env.PW_BASE_URL ?? `http://localhost:${PORT}`;

/**
 * End-to-end checks against a production build (`next build && next start`).
 * Set PW_NO_BUILD=1 to skip the build when .next is already up to date,
 * or PW_BASE_URL to point the suite at an already-running/deployed site.
 */
export default defineConfig({
  testDir: "./tests",
  outputDir: "./test-results",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: 0,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    serviceWorkers: "block",
  },
  projects: [
    { name: "mobile-s", use: { ...devices["Desktop Chrome"], viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
    { name: "mobile", use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" } },
    { name: "tablet", use: { ...devices["iPad Mini"], defaultBrowserType: "chromium" } },
    { name: "laptop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1920, height: 1080 } } },
  ],
  webServer: process.env.PW_BASE_URL
    ? undefined
    : {
        // builds into .next-e2e so a `next dev` running in .next is left alone
        command: process.env.PW_NO_BUILD ? `npx next start -p ${PORT}` : `npx next build && npx next start -p ${PORT}`,
        env: { NEXT_DIST_DIR: ".next-e2e" },
        url: baseURL,
        reuseExistingServer: true,
        timeout: 600_000,
        stdout: "ignore",
        stderr: "pipe",
      },
});
