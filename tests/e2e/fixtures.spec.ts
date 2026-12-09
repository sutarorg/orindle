import { expect, test } from "@playwright/test";
import {
  FIXTURE_BASE,
  collectErrors,
  expectNoErrors,
  expectNoHorizontalOverflow,
  gotoChecked,
} from "./helpers";

/**
 * Populated-UI QA against the fixture server (:3001, ORINDLE_ENABLE_TEST_FIXTURES=1).
 * Fixtures are test-only content; the production server must never show them.
 */

test.describe("Fixture mode (test environment only)", () => {
  test("fixture banner is visible so sample data can't be mistaken for production", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await gotoChecked(page, "/", FIXTURE_BASE);
    await expect(page.getByText("Test fixtures enabled")).toBeVisible();
    await expectNoErrors(errors);
  });

  test("production server does NOT serve fixtures", async ({ page }) => {
    await gotoChecked(page, "/");
    await expect(page.getByText("Test fixtures enabled")).toHaveCount(0);
    await expect(page.getByText("No stories published yet")).toBeVisible();
    const html = await page.content();
    expect(html).not.toContain("fixture-small-models");
  });

  test("homepage shows populated hero, trending and latest grids", async ({ page }) => {
    const errors = collectErrors(page);
    await gotoChecked(page, "/", FIXTURE_BASE);

    // Lead story with real title
    await expect(
      page.getByRole("heading", { name: "Small language models are moving onto everyday devices" }).first(),
    ).toBeVisible();

    // Trending with rank badges, latest grid cards
    await expect(page.getByRole("heading", { name: "Trending Now" })).toBeVisible();
    await expect(page.locator("#latest-heading")).toBeVisible();

    await expectNoErrors(errors);
    await expectNoHorizontalOverflow(page);
  });

  test("article template renders full reading experience", async ({ page }) => {
    const errors = collectErrors(page);
    await gotoChecked(
      page,
      "/articles/fixture-small-models-move-onto-devices",
      FIXTURE_BASE,
    );

    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Small language models",
    );
    await expect(page.getByText("Orindle Editorial Team").first()).toBeVisible();

    // Body structure
    await expect(page.getByRole("heading", { name: "Why local beats round-trip" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Where local models still struggle" })).toBeVisible();
    await expect(page.getByRole("list").first()).toBeVisible();

    // Sources block + tags + related
    await expect(page.getByRole("heading", { name: "Sources & methodology" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Related stories" })).toBeVisible();

    // Inline ad opportunity is structural and labeled
    await expect(page.getByText("This placement will display advertising once campaigns are live.")).toBeVisible();

    // Share actions exist (copy + intents)
    await expect(page.getByRole("button", { name: /Copy link/ })).toBeVisible();
    await expect(page.getByRole("link", { name: "Share on X" })).toHaveAttribute(
      "href",
      /x\.com\/intent\/tweet/,
    );

    await expectNoErrors(errors);
    await expectNoHorizontalOverflow(page);
  });

  test("copy-link feedback is truthful", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
    await gotoChecked(
      page,
      "/articles/fixture-review-note-taking-apps",
      FIXTURE_BASE,
    );
    await page.getByRole("button", { name: /Copy link/ }).click();
    await expect(page.getByRole("button", { name: /Link copied/ })).toBeVisible();
  });

  test("category grid, news list and search all show fixture content", async ({ page }) => {
    const errors = collectErrors(page);

    await gotoChecked(page, "/category/marketing-ecommerce", FIXTURE_BASE);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Marketing & E-commerce");
    expect(await page.locator("article").count()).toBeGreaterThanOrEqual(2);

    await gotoChecked(page, "/news", FIXTURE_BASE);
    await expect(page.getByRole("heading", { name: "Latest News" })).toBeVisible();
    expect(await page.locator("article").count()).toBeGreaterThanOrEqual(5);

    await gotoChecked(page, "/search?q=invoice", FIXTURE_BASE);
    await expect(page.getByText(/result for|results for/)).toBeVisible();
    await expect(page.getByRole("link", { name: /invoice automation/i })).toBeVisible();

    await expectNoErrors(errors);
    await expectNoHorizontalOverflow(page);
  });

  test("mobile article reading is comfortable at 390px", async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoChecked(
      page,
      "/articles/fixture-guide-evaluate-ai-vendors",
      FIXTURE_BASE,
    );
    await expectNoHorizontalOverflow(page);

    // Article body fills usable width with gutters (not a squeezed desktop layout)
    const bodyWidth = await page
      .locator(".article-body")
      .first()
      .evaluate((el) => el.getBoundingClientRect().width);
    expect(bodyWidth).toBeGreaterThan(320);
    expect(bodyWidth).toBeLessThanOrEqual(390);

    await expectNoErrors(errors);
  });
});
