import { describe, expect, it } from "vitest";
import { RAIL_CONFIG as C, computeRailsGeometry, RAILS_INLINE_SCRIPT } from "./rails";

/** Rendered-column model shared with globals.css / the inline script. */
function simulate(innerWidth: number, innerHeight: number) {
  const g = computeRailsGeometry(innerWidth, innerHeight);
  const gapPx = 8;
  const padding = 8;
  const rows = Array.from({ length: g.slotsPerRail }, (_, i) => ({
    top: padding + i * (g.slotHeight + gapPx),
    height: g.slotHeight,
  }));
  // The centre column is a minmax(0, --panel-w) track: its minimum content
  // width is ~0, so the rendered column is exactly --panel-w.
  const columns = {
    left: { start: 0, width: g.railWidth },
    gapLeft: { start: g.railWidth, width: g.railGap },
    panel: { start: g.railWidth + g.railGap, width: g.centralWidth },
    gapRight: {
      start: g.railWidth + g.railGap + g.centralWidth,
      width: g.railGap,
    },
    right: {
      start: g.railWidth + g.railGap + g.centralWidth + g.railGap,
      width: g.railWidth,
    },
  };
  const totalWidth = columns.right.start + columns.right.width;
  return { g, rows, columns, totalWidth };
}

describe("computeRailsGeometry", () => {
  it("renders exactly five slots per rail when enabled", () => {
    const g = computeRailsGeometry(1920, 1080);
    expect(g.enabled).toBe(true);
    expect(g.slotsPerRail).toBe(C.slotCount);
    expect(g.railCount).toBe(2);
  });

  it("sizes each slot as an exact 16:9 rectangle", () => {
    for (const [w, h] of [
      [1600, 900],
      [1728, 1117],
      [1920, 1080],
      [2560, 1440],
      [1440, 900],
    ]) {
      const g = computeRailsGeometry(w, h);
      if (!g.enabled) continue;
      expect(g.railWidth / g.slotHeight).toBeGreaterThan(16 / 9 - 0.02);
      expect(g.railWidth / g.slotHeight).toBeLessThan(16 / 9 + 0.02);
    }
  });

  it("fits the whole five-slot column inside the viewport height", () => {
    for (const [, h] of [
      [1600, 900],
      [1728, 1117],
      [1920, 1080],
      [2400, 800],
      [2560, 1440],
    ]) {
      const w = 1920;
      const g = computeRailsGeometry(w, h);
      if (!g.enabled) continue;
      const lastBottom = 8 + 4 * (g.slotHeight + 8) + g.slotHeight;
      expect(lastBottom).toBeLessThanOrEqual(h);
      // railHeight = padding + 8 gaps-of-8px + 5 slots; must fit the viewport
      expect(g.railHeight).toBeLessThanOrEqual(h);
      expect(g.railHeight).toBe(g.slotHeight * 5 + 8 * 8 + 16);
    }
  });

  it("never enables a single rail — always symmetric", () => {
    for (let width = 320; width <= 3200; width += 37) {
      for (const height of [600, 768, 900, 1080, 1440]) {
        const g = computeRailsGeometry(width, height);
        expect([0, 2]).toContain(g.railCount);
        expect(g.enabled).toBe(g.railCount === 2);
      }
    }
  });

  it("keeps the computed columns inside the viewport width", () => {
    for (let width = 1100; width <= 3200; width += 17) {
      const { g, totalWidth } = simulate(width, 1000);
      if (!g.enabled) continue;
      expect(totalWidth).toBeLessThanOrEqual(width);
      expect(g.centralWidth).toBeGreaterThanOrEqual(C.minCentral);
      expect(g.centralWidth).toBeLessThanOrEqual(C.panelMax);
    }
  });

  it("activates from the geometry, not a fixed 1600px breakpoint", () => {
    // 1280×800 is the smallest common laptop: rails fit with a 902px centre.
    expect(computeRailsGeometry(1280, 800).enabled).toBe(true);
    expect(computeRailsGeometry(1366, 768).enabled).toBe(true);
    expect(computeRailsGeometry(1440, 900).enabled).toBe(true);
    expect(computeRailsGeometry(1536, 864).enabled).toBe(true);
    expect(computeRailsGeometry(1600, 900).enabled).toBe(true);
    expect(computeRailsGeometry(1728, 1117).enabled).toBe(true);
    expect(computeRailsGeometry(1920, 1080).enabled).toBe(true);
  });

  it("turns off below the computed activation boundary", () => {
    // Rails need 2×rail + 2×gap + 900px of readable centre.
    const tooNarrow = computeRailsGeometry(1180, 800);
    expect(tooNarrow.enabled).toBe(false);
    expect(tooNarrow.railCount).toBe(0);
    expect(computeRailsGeometry(1024, 768).enabled).toBe(false);
    // Short viewports collapse the slot below the usable minimum.
    expect(computeRailsGeometry(2400, 500).enabled).toBe(false);
  });

  it("does not stretch banners past the maximum on very tall screens", () => {
    const g = computeRailsGeometry(3440, 2400);
    expect(g.railWidth).toBeLessThanOrEqual(C.maxSlotWidth);
  });

  it("grows the centre panel up to its cap when the viewport is wide enough", () => {
    const g = computeRailsGeometry(3000, 1000);
    expect(g.centralWidth).toBeLessThanOrEqual(C.panelMax);
    expect(g.centralWidth).toBeGreaterThanOrEqual(C.minCentral);
  });

  it("handles degenerate viewports without producing nonsense", () => {
    for (const [w, h] of [
      [0, 0],
      [1920, 40],
      [400, 900],
    ]) {
      const g = computeRailsGeometry(w, h);
      expect(Number.isFinite(g.railWidth)).toBe(true);
      expect(Number.isFinite(g.centralWidth)).toBe(true);
      expect(g.enabled).toBe(false);
    }
  });
});

describe("RAILS_INLINE_SCRIPT", () => {
  it("is a self-contained IIFE that sets data-rails before paint", () => {
    expect(RAILS_INLINE_SCRIPT).toContain("(function(){try{");
    expect(RAILS_INLINE_SCRIPT).toContain('setAttribute("data-rails"');
    expect(RAILS_INLINE_SCRIPT).toContain('setProperty("--rail-w"');
    expect(RAILS_INLINE_SCRIPT).toContain('setProperty("--slot-h"');
    expect(RAILS_INLINE_SCRIPT).toContain('setProperty("--rail-h"');
    expect(RAILS_INLINE_SCRIPT).toContain('setProperty("--panel-w"');
    expect(RAILS_INLINE_SCRIPT).toContain('addEventListener("resize"');
  });

  it("matches the pure function thresholds", () => {
    expect(RAILS_INLINE_SCRIPT).toContain(`slotCount:${C.slotCount}`);
    expect(RAILS_INLINE_SCRIPT).toContain(`minCentral:${C.minCentral}`);
    expect(RAILS_INLINE_SCRIPT).toContain(`minSlotWidth:${C.minSlotWidth}`);
    expect(RAILS_INLINE_SCRIPT).toContain(`maxSlotWidth:${C.maxSlotWidth}`);
    expect(RAILS_INLINE_SCRIPT).toContain(`panelMax:${C.panelMax}`);
    expect(RAILS_INLINE_SCRIPT).toContain(`railGap:${C.railGap}`);
  });

  it("parses as valid JavaScript", () => {
    expect(() => new Function(RAILS_INLINE_SCRIPT)).not.toThrow();
  });

  it("produces the same decision as computeRailsGeometry for sample viewports", () => {
    const html = {
      attrs: {} as Record<string, string>,
      styles: {} as Record<string, string>,
      setAttribute(name: string, value: string) {
        this.attrs[name] = value;
      },
      style: {
        styles: {} as Record<string, string>,
        removeProperty(this: { styles: Record<string, string> }, name: string) {
          delete this.styles[name];
        },
        setProperty(
          this: { styles: Record<string, string> },
          name: string,
          value: string,
        ) {
          this.styles[name] = value;
        },
      },
    };
    const handlers: Record<string, () => void> = {};
    const win = {
      innerWidth: 1440,
      innerHeight: 900,
      addEventListener(name: string, fn: () => void) {
        handlers[name] = fn;
      },
    };
    for (const [w, h] of [
      [1440, 900],
      [1280, 800],
      [1920, 1080],
      [1728, 1117],
      [2400, 500],
      [3000, 1400],
    ]) {
      win.innerWidth = w;
      win.innerHeight = h;
      new Function("window", "document", RAILS_INLINE_SCRIPT)(win, {
        documentElement: html,
      });
      const g = computeRailsGeometry(w, h);
      expect(html.attrs["data-rails"], `${w}×${h}`).toBe(
        g.enabled ? "on" : "off",
      );
      if (g.enabled) {
        expect(html.style.styles["--rail-w"]).toBe(`${g.railWidth}px`);
        expect(html.style.styles["--slot-h"]).toBe(`${g.slotHeight}px`);
        expect(html.style.styles["--rail-h"]).toBe(`${g.railHeight}px`);
        expect(html.style.styles["--panel-w"]).toBe(
          `${g.centralWidth}px`,
        );
      }
    }
  });
});
