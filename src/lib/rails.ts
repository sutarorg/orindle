/**
 * Wide-desktop advertising-rail geometry — the single source of truth.
 *
 * Used by:
 *  - the pre-paint inline script injected in the root layout (correct values
 *    before first paint, no layout shift, no flash of the wrong rail height);
 *  - the CSS custom properties consumed by `.orindle-shell` / `.ad-rail`
 *    (see src/app/globals.css);
 *  - `DesktopAdRails` (exactly five slots per side);
 *  - unit tests (vitest) that lock the thresholds;
 *  - Playwright geometry assertions (tests/e2e/ad-rails.spec.ts).
 *
 * Layout contract (docs/orindle/DESIGN_SYSTEM.md §5.4):
 *  - the shell is a three-column CSS grid  [leftRail] [central panel] [rightRail]
 *  - five equal 16:9 slots per rail, stacked, with four inter-slot gaps and
 *    top/bottom padding;
 *  - the whole rail block is exactly one viewport tall (`--rail-h`), so the
 *    fifth slot always ends at the bottom of the screen — never below it;
 *  - the rails only appear when the central panel keeps a readable minimum
 *    width *and* the slots stay tall enough to be a legitimate 16:9 banner;
 *  - both rails always toggle together.
 *
 * The previous implementation computed a rail width but never applied it to the
 * panel (no CSS grid gap, fixed 8px rail gap in CSS vs 12px in JS) and used an
 * arbitrary 1600px breakpoint. This module derives everything from the actual
 * viewport so the computed values are the rendered values.
 */

export const RAIL_CONFIG = {
  /** five 16:9 slots per rail */
  slotCount: 5,
  /** gaps between slots: slotCount - 1, each SLOT_GAP px */
  slotGaps: 4,
  /** vertical breathing room split across the top and bottom of the rail */
  verticalPadding: 16,
  /** horizontal gap between a rail and the central panel (identical both sides) */
  railGap: 12,
  /** never show rails that would make the 16:9 banner narrower than this */
  minSlotWidth: 150,
  /** the banner may not grow beyond this even on very tall viewports */
  maxSlotWidth: 340,
  /** the central editorial panel must keep at least this width */
  minCentral: 900,
  /** central editorial panel max width (matches `.orindle-panel`) */
  panelMax: 1180,
} as const;

export interface RailsGeometry {
  /** true only when both rails fit and every slot is a usable 16:9 banner */
  enabled: boolean;
  /** height of the stacked five-slot block (padding + 5 slots + 4 gaps) */
  railHeight: number;
  /** exact height of one 16:9 slot */
  slotHeight: number;
  /** exact width of one 16:9 slot (= rail width) */
  railWidth: number;
  /** gap between a rail and the central panel */
  railGap: number;
  /** computed width of the central panel */
  centralWidth: number;
  /** 0 or 2: the rails are always symmetric */
  railCount: 0 | 2;
  /** slots rendered per rail (0 when disabled) */
  slotsPerRail: number;
}

const EMPTY_GEOMETRY = {
  enabled: false,
  railHeight: 0,
  slotHeight: 0,
  railWidth: 0,
  railGap: RAIL_CONFIG.railGap,
  railCount: 0,
  slotsPerRail: 0,
} as const;

/**
 * Pure geometry — safe to unit test and to serialize into the inline script.
 *
 * Height rule:   5·h + 4·gap + top/bottom padding == rail block height ≤ viewport height
 * Width rule:    rail + gap + panel + gap + rail ≤ viewport width
 * Banner rule:   w / h == 16 / 9 exactly (computed from one dimension)
 *
 * The two rules can conflict (a tall viewport makes a height-derived banner too
 * wide for the side columns; a short viewport makes a width-derived banner too
 * tall to stack five times). The geometry therefore tries the height-derived
 * size first and falls back to the largest width that still leaves a readable
 * centre — the banner then simply ends before the bottom of the viewport instead
 * of clipping. `minSlotWidth`/`maxSlotWidth` bound both attempts.
 */
export function computeRailsGeometry(
  innerWidth: number,
  innerHeight: number,
): RailsGeometry {
  const c = RAIL_CONFIG;
  const gapPx = 8;
  const width = Math.floor(innerWidth);
  const height = Math.floor(innerHeight);
  if (width <= 0 || height <= 0) {
    return { ...EMPTY_GEOMETRY, centralWidth: 0 };
  }

  const usable = height - c.verticalPadding;
  const gapTotal = c.slotGaps * gapPx;
  const slotHeightFromViewport = (usable - 2 * gapTotal) / c.slotCount;
  const slotHeightMaxByRule = Math.floor(slotHeightFromViewport);
  const widthFromHeight = (slotHeightMaxByRule * 16) / 9;
  const widthFromColumns =
    (width - c.railGap * 2 - c.minCentral) / 2;
  const slotWidth = Math.floor(
    Math.min(widthFromHeight, widthFromColumns, c.maxSlotWidth),
  );
  // Reserved for the CSS grid; the check below uses the rendered width. */
  if (slotWidth < c.minSlotWidth) {
    return { ...EMPTY_GEOMETRY, centralWidth: Math.max(0, Math.min(c.panelMax, width)) };
  }

  // Largest 16:9 slot height that both the viewport and the chosen width allow.
  const slotHeight = Math.min(
    Math.floor((slotWidth * 9) / 16),
    slotHeightMaxByRule,
  );
  if (slotHeight < 1) {
    return { ...EMPTY_GEOMETRY, centralWidth: Math.max(0, Math.min(c.panelMax, width)) };
  }
  const railWidth = Math.floor((slotHeight * 16) / 9);
  if (railWidth < c.minSlotWidth) {
    return { ...EMPTY_GEOMETRY, centralWidth: Math.max(0, Math.min(c.panelMax, width)) };
  }

  const centralWidth = Math.min(
    c.panelMax,
    width - c.railGap * 2 - railWidth * 2,
  );
  if (centralWidth < c.minCentral) {
    return { ...EMPTY_GEOMETRY, centralWidth: Math.max(0, centralWidth) };
  }

  const railHeight =
    slotHeight * c.slotCount + gapTotal * 2 + c.verticalPadding;

  return {
    enabled: true,
    railHeight,
    slotHeight,
    railWidth,
    railGap: c.railGap,
    centralWidth: Math.floor(centralWidth),
    railCount: 2,
    slotsPerRail: c.slotCount,
  };
}

/**
 * Pre-paint script: sets html[data-rails] and the CSS variables that size the
 * three-column shell before first paint, then keeps them fresh on resize.
 * Inlined into <head> as an ES5-safe, self-contained IIFE. Without JS the rails
 * stay hidden (progressive enhancement) and the single-column shell is used.
 *
 * Keep in lockstep with computeRailsGeometry — `RAILS_INLINE_SCRIPT` is checked
 * against the pure function by src/lib/rails.test.ts.
 */
export const RAILS_INLINE_SCRIPT = `(function(){try{
var C={slotCount:5,slotGaps:4,verticalPadding:16,railGap:12,minSlotWidth:150,maxSlotWidth:340,minCentral:900,panelMax:1180};
function t(){
var w=Math.floor(window.innerWidth),h=Math.floor(window.innerHeight);
var r=document.documentElement;
function off(){r.setAttribute("data-rails","off");r.style.removeProperty("--rail-w");r.style.removeProperty("--slot-h");r.style.removeProperty("--rail-h");r.style.removeProperty("--rail-gap");r.style.removeProperty("--panel-w")}
if(!w||!h){off();return}
var gapPx=8,gapTotal=C.slotGaps*gapPx;
var usable=h-C.verticalPadding;
var rawSH=(usable-2*gapTotal)/C.slotCount;
var shMax=Math.floor(rawSH);
var wFromH=shMax*16/9;
var wFromCols=(w-C.railGap*2-C.minCentral)/2;
var slotW=Math.floor(Math.min(wFromH,wFromCols,C.maxSlotWidth));
if(slotW<C.minSlotWidth){off();return}
var slotH=Math.min(Math.floor(slotW*9/16),shMax);
if(slotH<1){off();return}
var railW=Math.floor(slotH*16/9);
if(railW<C.minSlotWidth){off();return}
var central=Math.min(C.panelMax,w-C.railGap*2-railW*2);
if(central<C.minCentral){off();return}
var railH=slotH*C.slotCount+gapTotal*2+C.verticalPadding;
r.setAttribute("data-rails","on");
r.style.setProperty("--rail-w",railW+"px");
r.style.setProperty("--slot-h",slotH+"px");
r.style.setProperty("--rail-h",railH+"px");
r.style.setProperty("--rail-gap",C.railGap+"px");
r.style.setProperty("--panel-w",Math.floor(central)+"px");
}
t();
var s;
window.addEventListener("resize",function(){clearTimeout(s);s=setTimeout(t,120)});
window.addEventListener("orientationchange",function(){clearTimeout(s);s=setTimeout(t,120)});
}catch(e){}})();`;
