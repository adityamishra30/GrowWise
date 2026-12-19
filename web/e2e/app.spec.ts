import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("GrowWise India E2E & Accessibility", () => {
  test("(a) /compare loads with no console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/compare");
    await expect(page.getByRole("heading", { name: "Master Comparator" })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("(b) changing lumpsum and reloading with the URL restores inputs", async ({ page }) => {
    await page.goto("/compare");
    const lumpsumInput = page.locator("#lumpsum-input");
    await lumpsumInput.fill("500000");
    await page.waitForTimeout(300);

    const sharedUrl = page.url();
    expect(sharedUrl).toContain("lumpsum=500000");

    await page.goto(sharedUrl);
    await expect(page.locator("#lumpsum-input")).toHaveValue("5,00,000");
  });

  test("(c) toggling Headline | After tax | Real updates the chart title", async ({ page }) => {
    await page.goto("/compare");
    const title = page.getByTestId("growth-chart-title");
    await expect(title).toContainText("Real Value");

    await page.getByRole("button", { name: "Headline" }).click();
    await expect(title).toContainText("Headline Value");

    await page.getByRole("button", { name: "After tax" }).click();
    await expect(title).toContainText("After-Tax Value");
  });

  test("(d) register, verify with demo code toast, and land on /profile", async ({ page }) => {
    await page.goto("/register");
    await page.getByLabel(/full name/i).fill("Test Investor");
    await page.getByLabel(/email/i).fill("playwright-test@example.com");
    await page.getByRole("button", { name: /continue|send|create/i }).click();

    await page.waitForURL(/\/verify/);
    const toastCodeMatch = await page.locator("body").innerText();
    const match = toastCodeMatch.match(/\b(\d{6})\b/);
    expect(match).not.toBeNull();
    const code = match![1];

    const boxes = page.locator('input[type="text"]');
    for (let i = 0; i < 6; i++) {
      await boxes.nth(i).fill(code[i]);
    }
    await page.waitForURL(/\/profile/, { timeout: 10_000 });
    await expect(page.getByRole("heading", { name: /account|profile/i }).first()).toBeVisible();
  });

  test("(e) key navbar and footer routes render non-empty pages", async ({ page }) => {
    const routes = [
      "/",
      "/compare",
      "/calculators/fd",
      "/calculators/rd",
      "/calculators/sip",
      "/calculators/lumpsum",
      "/calculators/ppf",
      "/real-returns",
      "/inflation",
      "/rates",
      "/learn",
      "/methodology",
      "/privacy",
      "/terms",
      "/about",
      "/data-sources",
      "/disclaimer",
    ];
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator("main")).toBeVisible();
      const text = (await page.locator("main").innerText()).trim();
      expect(text.length, `Route ${route} should not be blank`).toBeGreaterThan(20);
    }
  });

  test("(f) dark mode persists after reload", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: /theme|dark|light/i }).first();
    await toggle.click();
    const isDarkBefore = await page.evaluate(() =>
      document.documentElement.classList.contains("dark")
    );
    expect(isDarkBefore).toBe(true);

    await page.reload();
    const isDarkAfter = await page.evaluate(() =>
      document.documentElement.classList.contains("dark")
    );
    expect(isDarkAfter).toBe(true);
  });

  for (const route of ["/", "/compare", "/calculators/sip", "/login"]) {
    test(`a11y: no serious or critical axe violations on ${route}`, async ({ page }) => {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      const severe = results.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical"
      );
      expect(severe, JSON.stringify(severe.map((v) => v.id), null, 2)).toEqual([]);
    });
  }

  test("a11y: no serious or critical axe violations on /profile", async ({ page }) => {
    await page.goto("/register");
    await page.getByLabel(/full name/i).fill("A11y Tester");
    await page.getByLabel(/email/i).fill("a11y-profile@example.com");
    await page.getByRole("button", { name: /continue|send|create/i }).click();

    await page.waitForURL(/\/verify/);
    const bodyText = await page.locator("body").innerText();
    const match = bodyText.match(/\b(\d{6})\b/);
    expect(match).not.toBeNull();
    const code = match![1];

    const boxes = page.locator('input[type="text"]');
    for (let i = 0; i < 6; i++) {
      await boxes.nth(i).fill(code[i]);
    }
    await page.waitForURL(/\/profile/, { timeout: 10_000 });
    await page.waitForLoadState("networkidle");

    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const severe = results.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical"
    );
    expect(severe, JSON.stringify(severe.map((v) => v.id), null, 2)).toEqual([]);
  });
});
