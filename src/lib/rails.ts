/**
 * Wide-desktop ad-rail geometry.
 *
 * The computation below is the single source of truth used by:
 *  - the pre-paint inline script injected in the root layout (no layout shift), and
 *  - unit tests (vitest) that lock the thresholds.
 *
 * Design rules (docs/orindle/DESIGN_SYSTEM.md §5.4):
 *  - five 16:9 slots per rail, stacked vertically, sized from viewport height
 *  - rails only when the central panel keeps a readable minimum width
 *  - never below 1600px viewport width
 */

export const RAIL_CONFIG = {
  /** minimum viewport width for rails */
  minWidth: 1600,
  /** minimum readable central panel width while rails are shown */
  minCentral: 960,
  /** maximum useful rail width (guards absurdly tall viewports) */
  maxRailWidth: 430,
  /** gap between a rail and the central panel, both sides */
  railGap: 12,
  /** outer vertical padding around the five slots, top + bottom combined */
  verticalPadding: 24,
  /** gaps between the five slots (4 gaps) */
  slotGaps: 32,
  slotCount: 5,
  /** central panel max width */
  panelMax: 1180,
} as const;

export interface RailsGeometry {
  rowHeight: number;
  railWidth: number;
  centralWidth: number;
  enabled: boolean;
}

/** Pure geometry — safe to unit test and to serialize into an inline script. */
export function computeRailsGeometry(
  innerWidth: number,
  innerHeight: number,
): RailsGeometry {
  const c = RAIL_CONFIG;
  const rowHeight =
    (innerHeight - c.verticalPadding - c.slotGaps) / c.slotCount;
  const railWidth = (rowHeight * 16) / 9;
  const centralWidth = Math.min(
    c.panelMax,
    innerWidth - c.railGap * 2 - railWidth * 2,
  );
  const enabled =
    innerWidth >= c.minWidth &&
    rowHeight > 0 &&
    railWidth <= c.maxRailWidth &&
    centralWidth >= c.minCentral;

  return {
    rowHeight,
    railWidth,
    centralWidth,
    enabled: enabled && Number.isFinite(railWidth),
  };
}

/**
 * Pre-paint script: sets html[data-rails] and --rail-w before first paint, then keeps
 * them fresh on resize. Without JS the rails stay hidden (progressive enhancement).
 * Must remain ES5-safe and self-contained (it is inlined into <head>).
 */
export const RAILS_INLINE_SCRIPT = `(function(){try{
var C={minWidth:1600,minCentral:960,maxRailWidth:430,railGap:12,verticalPadding:24,slotGaps:32,slotCount:5,panelMax:1180};
function t(){var w=window.innerWidth,h=window.innerHeight;
var rowH=(h-C.verticalPadding-C.slotGaps)/C.slotCount;
var railW=rowH*16/9;
var central=Math.min(C.panelMax,w-C.railGap*2-railW*2);
var on=w>=C.minWidth&&rowH>0&&railW<=C.maxRailWidth&&central>=C.minCentral;
var r=document.documentElement;
r.setAttribute("data-rails",on?"on":"off");
r.style.setProperty("--rail-w",(on?railW:0)+"px");}
t();
var s;window.addEventListener("resize",function(){clearTimeout(s);s=setTimeout(t,120)});
}catch(e){}})();`;
