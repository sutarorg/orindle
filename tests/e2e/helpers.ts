import { expect, type Page } from "@playwright/test";

export const FIXTURE_BASE = "http://127.0.0.1:3001";

/** Collect console errors + uncaught page errors for later assertion. */
export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  return errors;
}

export async function expectNoErrors(errors: string[]) {
  expect(errors, `Unexpected browser errors:\n${errors.join("\n")}`).toEqual([]);
}

/** Fails when the document scrolls horizontally at the current viewport. */
export async function expectNoHorizontalOverflow(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(
    scrollWidth,
    `Horizontal overflow: scrollWidth=${scrollWidth} > clientWidth=${clientWidth}`,
  ).toBeLessThanOrEqual(clientWidth + 1);
}

export async function gotoChecked(page: Page, path: string, base?: string) {
  const url = base ? `${base}${path}` : path;
  const response = await page.goto(url, { waitUntil: "load" });
  expect(response?.status(), `GET ${url}`).toBeLessThan(400);
  // Give hydration a moment before interaction assertions.
  await page.waitForTimeout(250);
  return response;
}
