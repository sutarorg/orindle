import { test, expect } from "@playwright/test";
import { collectErrors, expectNoErrors, expectNoHorizontalOverflow } from "./helpers";

/**
 * Advertiser workspace access control.
 *
 * Without Supabase credentials the dashboard is closed with a truthful page and a
 * working route to advertising information and contact. With credentials, a
 * signed-out visitor is redirected to /login. No private data is ever rendered to
 * an unauthenticated visitor.
 */

const routes = [
  "/advertiser",
  "/advertiser/profile",
  "/advertiser/creatives",
  "/advertiser/reports",
  "/advertiser/billing",
  "/advertiser/account",
];

const viewports = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];

for (const vp of viewports) {
  test(`advertiser routes are gated and fit at ${vp.width}`, async ({ page }) => {
    await page.setViewportSize(vp);
    const errors = collectErrors(page);

    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), route).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      const closed = page.getByRole("heading", { name: /Advertiser accounts are not open yet/i });
      const signedOut = page.url().includes("/login");
      expect((await closed.count()) > 0 || signedOut, `${route} must not render account data`).toBe(true);

      await expectNoHorizontalOverflow(page);
    }

    await expectNoErrors(errors);
  });
}

test("closed advertiser workspace offers real next steps", async ({ page }) => {
  await page.goto("/advertiser");
  await expect(page.getByRole("link", { name: "Advertising information" })).toHaveAttribute(
    "href",
    "/advertise",
  );
  await expect(page.getByRole("link", { name: "Contact us" })).toHaveAttribute("href", "/contact");
});
