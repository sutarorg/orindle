import { test, expect } from "@playwright/test";
import {
  collectErrors,
  expectNoErrors,
  expectNoHorizontalOverflow,
} from "./helpers";

/**
 * Administrator sign-in.
 *
 * The page lives at /admin/login, outside the workspace route group, so the guard
 * cannot block the door it redirects to. These specs cover both deployment states:
 * unconfigured (truthful notice, no form) and configured (real form).
 */

for (const vp of [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
]) {
  test(`admin sign-in page renders and fits at ${vp.width}`, async ({
    page,
  }) => {
    await page.setViewportSize(vp);
    const errors = collectErrors(page);

    const response = await page.goto("/admin/login");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const form = page.getByRole("button", { name: "Sign in to admin" });
    const notConfigured = page.getByRole("heading", {
      name: /Admin sign-in is not configured/i,
    });

    // Exactly one of the two truthful states is present.
    const hasForm = (await form.count()) > 0;
    const hasNotice = (await notConfigured.count()) > 0;
    expect(hasForm || hasNotice).toBe(true);
    expect(hasForm && hasNotice).toBe(false);

    if (hasForm) {
      await expect(page.getByLabel("Email address")).toBeVisible();
      await expect(page.getByLabel("Password")).toBeVisible();
      // No password value is ever prefilled.
      await expect(page.getByLabel("Password")).toHaveValue("");
    }

    await expectNoHorizontalOverflow(page);
    await expectNoErrors(errors);
  });
}

test("the admin guard sends signed-out visitors to the admin sign-in page", async ({
  page,
}) => {
  const response = await page.goto("/admin");
  // Unconfigured deployments show the setup screen; configured ones redirect.
  const setupScreen = page.getByRole("heading", {
    name: /Admin workspace is not configured/i,
  });
  if ((await setupScreen.count()) === 0) {
    expect(page.url()).toContain("/admin/login");
  }
  expect(response?.status()).toBeLessThan(400);
});

test("an external next= target is sanitised, not used as a link or redirect", async ({
  page,
}) => {
  const response = await page.goto(
    "/admin/login?next=https%3A%2F%2Fevil.example%2Fphish",
  );
  // The request URL itself appears in the RSC payload; what must never appear is a
  // link, form action or meta refresh pointing at the external host.
  expect(response?.status()).toBe(200);
  expect(page.url()).toContain("127.0.0.1");
  const externalLinks = await page.locator('a[href*="evil.example"]').count();
  const externalActions = await page
    .locator('form[action*="evil.example"]')
    .count();
  expect(externalLinks).toBe(0);
  expect(externalActions).toBe(0);
});

test("the sign-in page is excluded from indexing", async ({ page }) => {
  await page.goto("/admin/login");
  const robots = await page
    .locator('meta[name="robots"]')
    .getAttribute("content");
  expect(robots ?? "").toMatch(/noindex/i);
});
