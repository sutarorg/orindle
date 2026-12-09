import { test, expect, type Page } from "@playwright/test";
import { collectErrors, expectNoErrors, expectNoHorizontalOverflow } from "./helpers";

/**
 * Desktop advertising rails.
 *
 * The authoritative geometry lives in src/lib/rails.ts and is applied before paint
 * by the inline script (html[data-rails] + --rail-w/--slot-h/--rail-h/--panel-w).
 * These assertions check the *rendered* result, so a CSS regression that clips the
 * fifth right-hand slot or lets a rail overlap the centre panel fails.
 */

const ENABLED_VIEWPORTS = [
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1536, height: 864 },
  { width: 1600, height: 900 },
  { width: 1728, height: 1117 },
  { width: 1920, height: 1080 },
];

async function railsState(page: Page) {
  return page.evaluate(() => ({
    mode: document.documentElement.getAttribute("data-rails"),
  }));
}

for (const vp of ENABLED_VIEWPORTS) {
  test(`rails show five 16:9 slots per side at ${vp.width}×${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    const errors = collectErrors(page);
    await page.goto("/");

    expect((await railsState(page)).mode).toBe("on");

    const left = page.locator('[data-ad-rail="left"]');
    const right = page.locator('[data-ad-rail="right"]');
    await expect(left).toBeVisible();
    await expect(right).toBeVisible();

    const leftSlots = left.locator("[data-ad-slot]");
    const rightSlots = right.locator("[data-ad-slot]");
    await expect(leftSlots).toHaveCount(5);
    await expect(rightSlots).toHaveCount(5);

    for (const [side, slots] of [
      ["left", leftSlots],
      ["right", rightSlots],
    ] as const) {
      const boxes = [];
      for (let index = 0; index < 5; index += 1) {
        const box = await slots.nth(index).boundingBox();
        expect(box, `${side} slot ${index + 1} must be laid out`).not.toBeNull();
        boxes.push(box!);
      }

      // Every slot is 16:9 within a small sub-pixel tolerance.
      for (const [index, box] of boxes.entries()) {
        expect(
          Math.abs(box.width / box.height - 16 / 9),
          `${side} slot ${index + 1} must be 16:9 (got ${box.width}×${box.height})`,
        ).toBeLessThan(0.02);
      }

      // Symmetry: every slot on this side matches the other side's slot.
      const other = side === "left" ? rightSlots : leftSlots;
      for (let index = 0; index < 5; index += 1) {
        const peer = await other.nth(index).boundingBox();
        expect(peer, `peer slot ${index + 1}`).not.toBeNull();
        expect(Math.abs(boxes[index].width - peer!.width)).toBeLessThanOrEqual(1);
        expect(Math.abs(boxes[index].height - peer!.height)).toBeLessThanOrEqual(1);
      }

      // The fifth slot ends inside the viewport, above the bottom edge.
      const last = boxes[4];
      expect(last.y + last.height, `${side} fifth slot bottom`).toBeLessThanOrEqual(vp.height);
      expect(last.y, `${side} fifth slot must start on screen`).toBeLessThan(vp.height);
    }

    // The centre panel sits strictly between the two rails.
    const panel = await page.locator(".orindle-panel").boundingBox();
    const leftBox = await left.boundingBox();
    const rightBox = await right.boundingBox();
    expect(panel).not.toBeNull();
    expect(leftBox).not.toBeNull();
    expect(rightBox).not.toBeNull();
    expect(panel!.x).toBeGreaterThanOrEqual(leftBox!.x + leftBox!.width);
    expect(panel!.x + panel!.width).toBeLessThanOrEqual(rightBox!.x + 1);

    // Header, navigation, main content and footer stay inside the centre panel.
    for (const selector of ["header", "nav", "main", "footer"]) {
      const box = await page.locator(`.orindle-panel ${selector}`).first().boundingBox();
      expect(box, `${selector} must be inside the centre panel`).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(panel!.x - 1);
      expect(box!.x + box!.width).toBeLessThanOrEqual(panel!.x + panel!.width + 1);
    }

    // No rail element contains site chrome.
    await expect(left.locator("header, nav, footer, main")).toHaveCount(0);
    await expect(right.locator("header, nav, footer, main")).toHaveCount(0);

    await expectNoHorizontalOverflow(page);
    await expectNoErrors(errors);
  });
}

for (const vp of [
  { width: 1024, height: 768 },
  { width: 1112, height: 834 },
  { width: 2400, height: 500 },
]) {
  test(`rails stay hidden below the geometric threshold at ${vp.width}×${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.goto("/");
    expect((await railsState(page)).mode).toBe("off");
    await expect(page.locator('[data-ad-rail="left"]')).toBeHidden();
    await expect(page.locator('[data-ad-rail="right"]')).toBeHidden();
    await expectNoHorizontalOverflow(page);
  });
}
