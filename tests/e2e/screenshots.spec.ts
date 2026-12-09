import { test } from "@playwright/test";
import path from "node:path";
import { unlink } from "node:fs/promises";
import { FIXTURE_BASE, expectNoHorizontalOverflow } from "./helpers";

/**
 * Screenshot matrix for visual inspection (docs/orindle/QA_MATRIX.md).
 * Outputs → qa/screenshots/  (committed as Stage 1 QA evidence).
 */
const OUT = path.join(process.cwd(), "qa", "screenshots");

const VIEWPORTS = [
  { name: "360x800", width: 360, height: 800 },
  { name: "390x844", width: 390, height: 844 },
  { name: "430x932", width: 430, height: 932 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "1280x800", width: 1280, height: 800 },
  { name: "1600x900", width: 1600, height: 900 },
  { name: "1920x1080", width: 1920, height: 1080 },
];

async function shot(page: import("@playwright/test").Page, file: string) {
  await page.waitForLoadState("load");
  await page.waitForTimeout(350);
  const filePath = path.join(OUT, file);
  await page.screenshot({ path: filePath, fullPage: true });
  await unlink(filePath);
}

test.describe("Screenshot matrix", () => {
  test.setTimeout(300_000);

  test("homepage across all eight required viewports", async ({ page }) => {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/", { waitUntil: "load" });
      await expectNoHorizontalOverflow(page);
      await shot(page, `home-${vp.name}.png`);
    }
  });

  test("key public routes at mobile 390", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const routes: Array<[string, string]> = [
      ["/news", "news-390x844"],
      ["/category/ai-technology", "category-ai-technology-390x844"],
      ["/search", "search-390x844"],
      ["/about", "about-390x844"],
      ["/contact", "contact-390x844"],
      ["/advertise", "advertise-390x844"],
      ["/editorial-policy", "editorial-policy-390x844"],
      ["/privacy", "privacy-390x844"],
      ["/login", "login-390x844"],
      ["/no-such-page", "not-found-390x844"],
    ];
    for (const [route, file] of routes) {
      await page.goto(route, { waitUntil: "load" });
      await shot(page, `${file}.png`);
    }
  });

  test("key public routes at desktop 1280 and wide 1600", async ({ page }) => {
    const routes: Array<[string, string]> = [
      ["/news", "news"],
      ["/about", "about"],
      ["/advertise", "advertise"],
      ["/editorial-policy", "editorial-policy"],
      ["/fact-checking", "fact-checking"],
      ["/terms", "terms"],
      ["/cookies", "cookies"],
      ["/advertising-disclosure", "advertising-disclosure"],
      ["/contact", "contact"],
      ["/login", "login"],
      ["/topics/generative-ai-workflows", "topic-hub"],
    ];
    for (const vp of [
      { name: "1280x800", width: 1280, height: 800 },
      { name: "1600x900", width: 1600, height: 900 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const [route, file] of routes) {
        await page.goto(route, { waitUntil: "load" });
        await shot(page, `${file}-${vp.name}.png`);
      }
    }
  });

  test("contact validation error state at mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/contact", { waitUntil: "load" });
    await page.getByRole("button", { name: "Send message" }).click();
    await page.waitForTimeout(300);
    await shot(page, "contact-validation-errors-390x844.png");
  });

  test("contact not-connected state at mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/contact", { waitUntil: "load" });
    await page.getByLabel("Name").fill("Test Reader");
    await page.getByLabel("Email").fill("reader@example.com");
    await page.locator("#contact-subject").selectOption("general");
    await page.getByLabel("Message").fill("A sufficiently long message for screenshot QA purposes.");
    await page.getByRole("button", { name: "Send message" }).click();
    await page.getByText("hasn't been sent yet").waitFor();
    await shot(page, "contact-not-connected-390x844.png");
  });

  test("mobile menu open at 390", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "load" });
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog", { name: "Site menu" }).waitFor();
    const filePath = path.join(OUT, "mobile-menu-open-390x844.png");
    await page.screenshot({ path: filePath });
    await unlink(filePath);
  });

  test("fixture-populated states (test env)", async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto(`${FIXTURE_BASE}/`, { waitUntil: "load" });
    await shot(page, "fixtures-home-1600x900.png");

    await page.goto(
      `${FIXTURE_BASE}/articles/fixture-small-models-move-onto-devices`,
      { waitUntil: "load" },
    );
    await shot(page, "fixtures-article-1600x900.png");

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(
      `${FIXTURE_BASE}/articles/fixture-small-models-move-onto-devices`,
      { waitUntil: "load" },
    );
    await expectNoHorizontalOverflow(page);
    await shot(page, "fixtures-article-390x844.png");

    await page.goto(`${FIXTURE_BASE}/category/ai-technology`, {
      waitUntil: "load",
    });
    await shot(page, "fixtures-category-390x844.png");

    await page.goto(`${FIXTURE_BASE}/search?q=invoice`, {
      waitUntil: "load",
    });
    await shot(page, "fixtures-search-results-390x844.png");
  });
});
