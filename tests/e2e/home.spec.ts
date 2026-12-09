import { expect, test } from "@playwright/test";
import {
  collectErrors,
  expectNoErrors,
  expectNoHorizontalOverflow,
  gotoChecked,
} from "./helpers";

test.describe("Homepage (default / empty-content mode)", () => {
  test("renders shell, honest empty states and JSON-LD without browser errors", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await gotoChecked(page, "/");

    await expect(page).toHaveTitle(/Orindle News/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Orindle News",
    );

    // Honest empty states — no fake articles in production mode
    await expect(
      page.getByRole("heading", { name: "first stories are being prepared" }),
    ).toBeVisible();
    await expect(
      page.getByText("Trending rankings start with real reader signals"),
    ).toBeVisible();
    await expect(page.getByText("No stories published yet")).toBeVisible();

    // Section links are real routes
    await expect(page.getByText("Explore sections")).toBeVisible();
    await expect(page.getByRole("link", { name: "AI & Technology" }).first()).toBeVisible();

    // JSON-LD present
    const ldScripts = page.locator('script[type="application/ld+json"]');
    expect(await ldScripts.count()).toBeGreaterThanOrEqual(2);

    // Footer inside panel
    await expect(page.getByRole("contentinfo")).toBeVisible();
    await expect(page.getByRole("contentinfo")).toContainText("Orindle");

    await expectNoErrors(errors);
    await expectNoHorizontalOverflow(page);
  });

  test("mobile viewport (390×844): drawer nav works, no overflow", async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoChecked(page, "/");

    const hamburger = page.getByRole("button", { name: "Open menu" });
    await expect(hamburger).toBeVisible();
    await hamburger.click();

    const dialog = page.getByRole("dialog", { name: "Site menu" });
    const bounds = await dialog.boundingBox();
    expect(bounds?.height).toBeGreaterThan(800);
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole("link", { name: "Advertise", exact: true }).first(),
    ).toBeVisible();

    // Escape closes and focus returns to the trigger
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(hamburger).toBeFocused();

    await expectNoErrors(errors);
    await expectNoHorizontalOverflow(page);
  });

  test("wide desktop (1600×900): both ad rails with five 16:9 slots each", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 1600, height: 900 });
    await gotoChecked(page, "/");

    await expect(page.locator("html")).toHaveAttribute("data-rails", "on");

    const leftRail = page.getByRole("complementary", { name: /Left advertising rail/ });
    const rightRail = page.getByRole("complementary", { name: /Right advertising rail/ });
    await expect(leftRail).toBeVisible();
    await expect(rightRail).toBeVisible();
    expect(await leftRail.locator(".rail-slot").count()).toBe(5);
    expect(await rightRail.locator(".rail-slot").count()).toBe(5);

    // Slots are clearly labeled and honest about not being connected
    await expect(leftRail.getByText("Advertisement").first()).toBeVisible();
    await expect(leftRail.getByText("Reserved for approved").first()).toBeVisible();

    // Rails never contain header/footer/editorial content
    await expect(leftRail.getByRole("banner")).toHaveCount(0);
    await expect(leftRail.getByRole("contentinfo")).toHaveCount(0);

    // 16:9 aspect ratio preserved (±1px)
    const ratio = await leftRail.locator(".rail-slot").first().evaluate((el) => {
      const r = el.getBoundingClientRect();
      return r.width / r.height;
    });
    expect(Math.abs(ratio - 16 / 9)).toBeLessThan(0.02);

    await expectNoErrors(errors);
    await expectNoHorizontalOverflow(page);
  });

  test("compact desktop (1280×800): no outer rails", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await gotoChecked(page, "/");
    const railsOn = await page
      .locator("html")
      .getAttribute("data-rails")
      .catch(() => null);
    expect(railsOn === "on").toBe(false);
    await expect(page.locator(".ad-rail").first()).toBeHidden();
  });

  for (const size of [
    { width: 360, height: 800 },
    { width: 430, height: 932 },
    { width: 768, height: 1024 },
    { width: 1024, height: 768 },
    { width: 1920, height: 1080 },
  ]) {
    test(`no horizontal overflow at ${size.width}×${size.height}`, async ({ page }) => {
      await page.setViewportSize(size);
      await gotoChecked(page, "/");
      await expectNoHorizontalOverflow(page);
    });
  }
});
