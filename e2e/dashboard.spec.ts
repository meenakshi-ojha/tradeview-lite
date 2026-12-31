import { test, expect } from "@playwright/test";

test.describe("Dashboard", () => {
  test("loads with nav, hero, heatmap, stats, watchlist, and chart", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1, name: /US stock market/ })).toBeVisible();
    await expect(page.getByRole("link", { name: "Dashboard" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Markets" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Settings" })).toBeVisible();

    // Hero chart: one tab per US index
    for (const index of ["S&P 500", "Nasdaq 100", "Dow 30"]) {
      await expect(page.getByRole("button", { name: index, exact: true })).toBeVisible();
    }

    await expect(page.getByRole("heading", { name: "What's moving" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Biggest moves" })).toBeVisible();

    // Stats bar
    await expect(page.getByText("Tracking")).toBeVisible();

    // Default watchlist
    await expect(page.getByText("AAPL", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("MSFT", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("NVDA", { exact: true }).first()).toBeVisible();

    // Chart panel defaults to the first row (AAPL)
    await expect(page.getByText("AAPL price history")).toBeVisible();

    // News panel
    await expect(page.getByRole("heading", { name: "Market news" })).toBeVisible();

    expect(errors, `Console/page errors: ${errors.join("; ")}`).toHaveLength(0);
  });

  test("clicking a watchlist row updates the chart", async ({ page }) => {
    await page.goto("/");
    await page.locator('[data-index="1"]').click(); // MSFT row
    await expect(page.getByText("MSFT price history")).toBeVisible();
  });

  test("hero chart switches index and heatmap opens a detail dialog", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Nasdaq 100", exact: true }).click();
    await expect(page.getByRole("img", { name: /^NDX price line chart/ })).toBeVisible();

    await page.getByRole("button", { name: /^TSLA/ }).last().click();
    await expect(page.getByRole("dialog").getByText("TSLA price history")).toBeVisible();
  });

  test("theme choice survives a reload", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.getByRole("button", { name: "Switch between light and dark theme" }).click();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
  });

  for (const path of ["/", "/markets", "/settings"]) {
    test(`${path} fits a phone screen without sideways scrolling`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 740 });
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
