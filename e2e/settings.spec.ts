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

  // No provider key in this suite, so Real mode has to explain itself and
  // offer the way back rather than just showing empty prices.
  test("Real mode without a provider key says so and can be switched back", async ({ page }) => {
    await page.goto("/settings");
    await page.getByRole("button", { name: "Switch to Real", exact: true }).click();
    await expect(page.getByText(/doesn't have one yet/)).toBeVisible();
    await page.getByRole("button", { name: "Back to mock data" }).click();
    await expect(page.getByRole("heading", { name: "Prices: Mock" })).toBeVisible();
  });
});
