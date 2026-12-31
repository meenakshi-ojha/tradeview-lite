import { defineConfig, devices } from "@playwright/test";

// e2e suite runs exclusively against MOCK mode — REAL mode needs a live FMP
// key (never committed, absent in CI) and would otherwise burn the
// 250-calls/day quota on every CI run. See real-data-source.ts.
const port = process.env.PORT ?? "3000"; // `next start` reads PORT too

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "on-first-retry",
  },
  webServer: {
    command: "bun run start",
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
