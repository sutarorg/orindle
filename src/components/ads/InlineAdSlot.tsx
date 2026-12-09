"use client";

import { useEffect, useState } from "react";
import AdSlotShell from "./AdSlotShell";
import type { AdServeResponse } from "@/lib/types";

/**
 * In-article advertising opportunity.
 *
 * The editorial body only contains an `adOpportunity` block where the comfort
 * rules allow one (natural section break, after meaningful progress, spacing from
 * the previous ad). This component does not add ads on its own: it renders the
 * house creative immediately and upgrades to a paid creative only when the ad
 * service returns an eligible campaign for this slot.
 */
export default function InlineAdSlot({ id }: { id: string; index?: number }) {
  const [serve, setServe] = useState<AdServeResponse | null>(null);

  useEffect(() => {
    const pageKey = keyFor("orindle_ad_page");
    const sessionKey = keyFor("orindle_ad_session");
    const controller = new AbortController();
    const params = new URLSearchParams({
      placement: "inline-article",
      slot: "0",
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
        if (data?.creative) setServe(data);
      })
      .catch(() => {
        /* house creative stays in place */
      });
    return () => controller.abort();
  }, []);

  return (
    <div id={id} className="article-ad-opportunity my-8">
      <AdSlotShell
        kind="inline"
        placement="inline-article"
        index={0}
        serve={serve}
      />
    </div>
  );
}

function keyFor(name: string): string {
  try {
    const existing = sessionStorage.getItem(name);
    if (existing && existing.length >= 8) return existing;
    const created = randomKey();
    sessionStorage.setItem(name, created);
    return created;
  } catch {
    return randomKey();
  }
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
