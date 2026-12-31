import { test, expect } from "@playwright/test";

test.describe("Settings page", () => {
  test("shows the data-mode toggle and watchlist reset", async ({ page }) => {
    await page.goto("/settings");

    await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
    await expect(page.getByText("Mock mode is the default")).toBeVisible();
    await expect(page.getByRole("button", { name: "Switch to Real", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Reset to default watchlist" })).toBeVisible();
  });

  test("reset restores the default watchlist after edits", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Remove" }).first().click();

    await page.goto("/settings");
    await expect(page.getByText(/Currently tracking 2 symbols/)).toBeVisible();

    await page.getByRole("button", { name: "Reset to default watchlist" }).click();
    await expect(page.getByText(/Currently tracking 3 symbols: AAPL, MSFT, NVDA/)).toBeVisible();
  });

  // No provider key in this suite, so picking Real has to explain itself and keep
  // the simulated market on screen rather than showing empty prices.
  test("Real mode without a provider key says so and keeps the page full", async ({ page }) => {
    await page.goto("/settings");
    await page.getByRole("button", { name: "Switch to Real", exact: true }).click();
    await expect(page.getByText(/aren't connected on this site yet/)).toBeVisible();

    await page.goto("/markets");
    await expect(page.getByText(/aren't connected on this site yet/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Open AAPL chart" })).toContainText("$");

    await page.getByRole("button", { name: "Got it" }).click();
    await expect(page.getByText(/aren't connected on this site yet/)).not.toBeVisible();
  });
});
