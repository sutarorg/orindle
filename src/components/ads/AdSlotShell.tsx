import type { AdPlacementKind } from "@/lib/types";

interface AdSlotShellProps {
  kind: "rail" | "inline";
  placement: AdPlacementKind;
  index?: number;
}

/**
 * Structural advertising shell used until Stage 4 connects real inventory.
 * Quiet, clearly labeled, never disguised as editorial, never a dummy creative.
 */
export default function AdSlotShell({ kind, placement, index }: AdSlotShellProps) {
  const slotLabel =
    typeof index === "number" ? `${placement} slot ${index + 1}` : placement;

  if (kind === "rail") {
    return (
      <div
        className="rail-slot relative flex flex-col items-center justify-center rounded-[6px] border border-dashed border-line bg-[#FAFAFA] px-3 py-2"
        role="complementary"
        aria-label={`Advertisement, ${slotLabel} — not yet connected`}
      >
        <span className="absolute left-2 top-1.5 text-[10px] font-semibold uppercase tracking-[0.07em] text-ink-muted">
          Advertisement
        </span>
        <p className="mt-3 text-center text-[11px] leading-snug text-ink-muted">
          Reserved for approved
          <br />
          advertising
        </p>
      </div>
    );
  }

  return (
    <div
      className="relative flex min-h-[90px] w-full flex-col items-center justify-center rounded-[6px] border border-dashed border-line bg-[#FAFAFA] px-4 py-6"
      role="complementary"
      aria-label={`Advertisement, ${slotLabel} — not yet connected`}
    >
      <span className="absolute left-3 top-2 text-[10px] font-semibold uppercase tracking-[0.07em] text-ink-muted">
        Advertisement
      </span>
      <p className="mt-3 text-center text-xs leading-snug text-ink-muted">
        This placement will display advertising once campaigns are live.
      </p>
    </div>
  );
}

interface InlineAdOpportunityProps {
  id: string;
  index?: number;
}

/** In-article opportunity (structural). Stage 4 comfort engine may omit it. */
export function InlineAdOpportunity({ id, index = 0 }: InlineAdOpportunityProps) {
  return (
    <div id={id} className="my-8">
      <AdSlotShell kind="inline" placement="inline-article" index={index} />
    </div>
  );
}
