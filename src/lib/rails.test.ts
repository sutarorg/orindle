import { describe, expect, it } from "vitest";
import { RAIL_CONFIG as C, computeRailsGeometry, RAILS_INLINE_SCRIPT } from "@/lib/rails";

describe("computeRailsGeometry", () => {
  it("sizes five 16:9 rows from viewport height", () => {
    const g = computeRailsGeometry(1920, 1080);
    const expectedRow = (1080 - C.verticalPadding - C.slotGaps) / C.slotCount;
    expect(g.rowHeight).toBeCloseTo(expectedRow, 5);
    expect(g.railWidth).toBeCloseTo((expectedRow * 16) / 9, 5);
    // total rail block height fits the viewport exactly
    const total = g.rowHeight * C.slotCount + C.slotGaps + C.verticalPadding;
    expect(total).toBeLessThanOrEqual(1080);
  });

  it("keeps the central panel readable while rails are on", () => {
    const g = computeRailsGeometry(1920, 1080);
    expect(g.enabled).toBe(true);
    expect(g.centralWidth).toBeGreaterThanOrEqual(C.minCentral);
    // panel never exceeds its max width
    expect(g.centralWidth).toBeLessThanOrEqual(C.panelMax);
  });

  it("enables at 1600×900 (spec test size)", () => {
    expect(computeRailsGeometry(1600, 900).enabled).toBe(true);
  });

  it("enables at 1920×1080 (spec test size)", () => {
    expect(computeRailsGeometry(1920, 1080).enabled).toBe(true);
  });

  it("disables at 1728×1117 when geometry squeezes the panel below the floor", () => {
    const g = computeRailsGeometry(1728, 1117);
    expect(g.centralWidth).toBeLessThan(C.minCentral);
    expect(g.enabled).toBe(false);
  });

  it("never enables at 1280 or below", () => {
    expect(computeRailsGeometry(1280, 800).enabled).toBe(false);
    expect(computeRailsGeometry(1440, 900).enabled).toBe(false);
  });

  it("disables on short-but-wide viewports only when the panel floor fails", () => {
    // very wide + short: plenty of panel width → allowed
    expect(computeRailsGeometry(2400, 800).enabled).toBe(true);
    // tall viewport: rails get too wide → panel floor fails
    const tall = computeRailsGeometry(1600, 1600);
    expect(tall.enabled).toBe(false);
  });

  it("handles degenerate heights without producing nonsense", () => {
    const g = computeRailsGeometry(1920, 40);
    expect(Number.isFinite(g.railWidth)).toBe(true);
    expect(g.enabled).toBe(false);
  });
});

describe("RAILS_INLINE_SCRIPT", () => {
  it("is a self-contained IIFE that sets data-rails before paint", () => {
    expect(RAILS_INLINE_SCRIPT).toContain("(function(){try{");
    expect(RAILS_INLINE_SCRIPT).toContain('setAttribute("data-rails"');
    expect(RAILS_INLINE_SCRIPT).toContain('setProperty("--rail-w"');
    expect(RAILS_INLINE_SCRIPT).toContain("addEventListener(\"resize\"");
  });

  it("matches the pure function thresholds", () => {
    expect(RAILS_INLINE_SCRIPT).toContain(`minWidth:${C.minWidth}`);
    expect(RAILS_INLINE_SCRIPT).toContain(`minCentral:${C.minCentral}`);
    expect(RAILS_INLINE_SCRIPT).toContain(`maxRailWidth:${C.maxRailWidth}`);
    expect(RAILS_INLINE_SCRIPT).toContain(`panelMax:${C.panelMax}`);
  });
});
