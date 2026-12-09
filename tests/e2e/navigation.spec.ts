import { expect, test } from "@playwright/test";
import {
  collectErrors,
  expectNoErrors,
  expectNoHorizontalOverflow,
  gotoChecked,
} from "./helpers";

test.describe("Navigation & search UI", () => {
  test("skip link is the first tab stop and jumps to main", async ({ page }) => {
    await gotoChecked(page, "/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
  });

  test("desktop nav highlights the active category", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await gotoChecked(page, "/category/ai-technology");
    const active = page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "AI & Tech" });
    await expect(active).toHaveAttribute("aria-current", "page");
  });

  test("search icon opens /search; submitting a query updates the URL", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await gotoChecked(page, "/");
    await page.getByRole("link", { name: "Search Orindle News" }).click();
    await expect(page).toHaveURL(/\/search$/);

    // empty query → truthful validation, no navigation
    // (scoped to the form's own alert — Next.js also renders a route announcer)
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page.locator("#search-error")).toContainText("Enter a word or phrase");

    await page.getByRole("searchbox", { name: "Search Orindle News" }).fill("invoice automation");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL(/\/search\?q=invoice\+automation|\/search\?q=invoice%20automation/);

    // empty-state result (production mode has no stories)
    await expect(
      page.getByText(/No results for/),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Browse Latest News" })).toBeVisible();

    await expectNoErrors(errors);
  });

  test("news filters are real links with active state and reset", async ({ page }) => {
    const errors = collectErrors(page);
    await gotoChecked(page, "/news");
    await expect(page.getByRole("heading", { name: "Latest News" })).toBeVisible();

    const filters = page.getByRole("navigation", { name: "Filter news by section" });
    const software = filters.getByRole("link", { name: "Software", exact: true });
    await software.click();
    await expect(page).toHaveURL(/category=software-productivity/);
    await expect(software).toHaveAttribute("aria-current", "true");

    await expect(
      page.getByText("No stories in Software & Productivity yet"),
    ).toBeVisible();

    await filters.getByRole("link", { name: "All", exact: true }).click();
    await expect(page).toHaveURL(/\/news$/);
    await expect(
      filters.getByRole("link", { name: "All", exact: true }),
    ).toHaveAttribute("aria-current", "true");

    await expectNoErrors(errors);
  });

  test("branded 404 for unknown routes", async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto("/definitely-not-a-page");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "That page doesn't exist" })).toBeVisible();
    await expect(page.getByText("404 — page not found")).toBeVisible();
    await expect(page.getByRole("link", { name: "Go home" })).toBeVisible();
    expect(errors.filter((e) => !e.includes("Failed to load resource: the server responded with a status of 404"))).toEqual([]);
  });

  test("article route with no published story shows branded 404", async ({ page }) => {
    const response = await page.goto("/articles/no-such-story");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "That page doesn't exist" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Browse Latest News" })).toBeVisible();
  });

  test("footer legal links all resolve", async ({ page }) => {
    for (const href of [
      "/about",
      "/contact",
      "/advertise",
      "/editorial-policy",
      "/fact-checking",
      "/corrections",
      "/privacy",
      "/terms",
      "/cookies",
      "/advertising-disclosure",
      "/login",
      "/signup",
      "/forgot-password",
      "/rss.xml",
    ]) {
      const response = await page.goto(href);
      expect(response?.status(), href).toBeLessThan(400);
    }
    await expectNoHorizontalOverflow(page);
  });
});
