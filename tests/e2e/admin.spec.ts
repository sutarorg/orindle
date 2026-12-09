import { test, expect } from "@playwright/test";
import { collectErrors, expectNoErrors, expectNoHorizontalOverflow } from "./helpers";

/**
 * Admin workspace access control.
 *
 * These specs run against a deployment with no Supabase credentials, so the
 * truthful state is the setup screen: no data, no controls, no private pages.
 * With credentials configured, an unauthenticated visitor is redirected to
 * /login instead — both outcomes are asserted here so a regression to an open
 * dashboard fails the suite.
 */

const routes = [
  "/admin",
  "/admin/articles",
  "/admin/ai-studio",
  "/admin/advertising",
  "/admin/analytics",
  "/admin/seo",
  "/admin/earnings",
  "/admin/settings",
];

const viewports = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];

for (const vp of viewports) {
  test(`admin routes never expose data or overflow at ${vp.width}`, async ({ page }) => {
    await page.setViewportSize(vp);
    const errors = collectErrors(page);

    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), route).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      // Either the setup screen or the sign-in redirect — never the dashboard.
      const setup = page.getByRole("heading", { name: /Admin workspace is not configured/i });
      const signedOut = page.url().includes("/login");
      expect((await setup.count()) > 0 || signedOut, `${route} must not render admin data`).toBe(true);

      await expectNoHorizontalOverflow(page);
    }

    await expectNoErrors(errors);
  });
}

test("admin exposes no Google Analytics, Search Console or Gmail integration", async ({ page }) => {
  await page.goto("/admin");
  const body = (await page.locator("body").innerText()).toLowerCase();
  expect(body).not.toContain("google analytics");
  expect(body).not.toContain("search console");
  expect(body).not.toContain("gmail");
});
