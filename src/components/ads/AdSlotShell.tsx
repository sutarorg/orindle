import Link from "next/link";
import type { AdPlacementKind, AdServeResponse } from "@/lib/types";
import AdImpressionTracker from "./AdImpressionTracker";

interface AdSlotProps {
  kind: "rail" | "inline";
  placement: AdPlacementKind;
  index?: number;
  serve?: AdServeResponse | null;
}

/**
 * Advertising shell for one 16:9 placement (rails and in-article).
 *
 * - Eligible paid creative: the approved creative, clearly labelled
 *   “Advertisement”. The server records a served impression when it selected the
 *   creative; the browser records viewability once (50% visible for 1s) and
 *   clicks go through /api/ads/click so only the approved destination is used.
 * - No inventory: a real, restrained house creative linking to /advertise.
 *   House creative never counts as paid delivery.
 *
 * The 16:9 box is reserved by CSS before the image loads, so the slot never
 * shifts layout.
 */
export default function AdSlotShell({
  kind,
  placement,
  index = 0,
  serve = null,
}: AdSlotProps) {
  const slotLabel = `${placement} slot ${index + 1}`;
  const creative = serve?.creative ?? null;

  return (
    <div
      className={`rail-slot relative flex flex-col items-center justify-center rounded-[6px] border ${
        creative ? "border-line bg-surface" : "border-dashed border-line bg-[#FAFAFA]"
      }`}
      role="complementary"
      aria-label={`Advertisement, ${slotLabel}`}
      data-ad-slot={slotLabel}
      data-ad-kind={kind}
    >
      {creative ? (
        <>
          <span className="rail-slot__paid">Advertisement</span>
          <a
            href={`/api/ads/click?i=${encodeURIComponent(serve?.impressionId ?? "")}`}
            rel="sponsored noopener"
            className="rail-slot__link"
            aria-label={`Advertisement: ${creative.altText}`}
          >
            <span className="rail-slot__media">
              {/*
                Advertiser creative bytes are served straight from Supabase
                Storage: they must not be re-encoded or proxied through the
                Next.js image optimizer (third-party content, moderation-bound
                bytes, and no benefit at a fixed 16:9 size). Intrinsic width and
                height reserve the box before decode, so there is no CLS.
              */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={creative.imageUrl}
                alt={creative.altText}
                width={creative.width}
                height={creative.height}
                decoding="async"
              />
            </span>
          </a>
          {serve?.impressionId ? (
            <AdImpressionTracker impressionId={serve.impressionId} />
          ) : null}
        </>
      ) : (
        <Link href="/advertise" className="rail-slot__house">
          <span className="rail-slot__house-eyebrow">Reach Orindle readers</span>
          <span className="rail-slot__house-title">Advertise with Orindle</span>
          <span className="rail-slot__house-body">$99/month · shared pool</span>
        </Link>
      )}
    </div>
  );
}
