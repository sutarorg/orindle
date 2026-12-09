"use client";

import { useEffect, useState } from "react";
import AdSlotShell from "./AdSlotShell";
import type { AdPlacementKind, AdServeResponse } from "@/lib/types";

interface DesktopAdRailsProps {
  side: "left" | "right";
}

const SLOT_COUNT = 5;

/**
 * Outer advertising rails — ad-only inventory, exactly five 16:9 slots each.
 *
 * Visibility is controlled entirely by pre-paint geometry (html[data-rails] plus
 * the --rail-w/--slot-h/--rail-h custom properties from src/lib/rails.ts), so
 * this component always renders five slots per side and CSS decides whether the
 * symmetric three-column shell is active. Both rails are always on together.
 *
 * Inventory is fetched after mount from the first-party ad service so a cached
 * public page never bakes one advertiser's creative into the static shell. Until
 * (or unless) an eligible paid campaign exists, each slot shows the Orindle house
 * creative — never a fabricated advertiser and never a paid impression.
 */
export default function DesktopAdRails({ side }: DesktopAdRailsProps) {
  const placement: AdPlacementKind =
    side === "left" ? "rail-left" : "rail-right";
  const [serves, setServes] = useState<Array<AdServeResponse | null>>(
    () => Array.from({ length: SLOT_COUNT }, () => null),
  );

  useEffect(() => {
    // One page key per rendered document + one session key per browser tab.
    // Both are opaque random values: no address, device fingerprint or user id.
    const pageKey = randomKey();
    const sessionKey = sessionKeyForTab();
    const controller = new AbortController();

    for (let slot = 0; slot < SLOT_COUNT; slot += 1) {
      const params = new URLSearchParams({
        placement,
        slot: String(slot),
        page: pageKey,
        session: sessionKey,
      });
      fetch(`/api/ads/serve?${params}`, {
        signal: controller.signal,
        cache: "no-store",
        headers: { accept: "application/json" },
      })
        .then((response) => (response.ok ? response.json() : null))
        .then((data: AdServeResponse | null) => {
          if (!data?.creative) return;
          setServes((current) => {
            const next = [...current];
            next[slot] = data;
            return next;
          });
        })
        .catch(() => {
          /* house creative stays in place */
        });
    }

    return () => controller.abort();
  }, [placement]);

  return (
    <aside
      className={`ad-rail ad-rail--${side}`}
      data-ad-rail={side}
      aria-label={side === "left" ? "Left advertising rail" : "Right advertising rail"}
    >
      <div className="ad-rail__inner">
        {Array.from({ length: SLOT_COUNT }, (_, index) => (
          <AdSlotShell
            key={index}
            kind="rail"
            placement={placement}
            index={index}
            serve={serves[index]}
          />
        ))}
      </div>
    </aside>
  );
}

function randomKey(): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Session key lives in sessionStorage so a reload keeps the frequency window. */
function sessionKeyForTab(): string {
  try {
    const existing = sessionStorage.getItem("orindle_ad_session");
    if (existing && existing.length >= 8) return existing;
    const created = randomKey();
    sessionStorage.setItem("orindle_ad_session", created);
    return created;
  } catch {
    return randomKey();
  }
}
