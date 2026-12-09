import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  MAX_IMPRESSIONS_PER_ADVERTISER_PER_SESSION,
  ROTATION_WINDOW_DAYS,
  rankCandidates,
  type RotationCandidate,
} from "./rotation";
import type { AdPlacementKind, AdServeResponse } from "@/lib/types";

/**
 * First-party ad delivery against Supabase.
 *
 * Returns `null` whenever Supabase is not configured, no campaign is eligible,
 * or the service errors — callers then render the house creative, which is never
 * counted as paid delivery. No impression is ever fabricated.
 */

const PLACEMENTS: AdPlacementKind[] = [
  "rail-left",
  "rail-right",
  "inline-article",
];

export function isAdDeliveryConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

function privileged(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !secret) return null;
  return createClient(url, secret, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

interface CandidateRow {
  creative_id: string;
  advertiser_id: string;
  public_asset_path: string;
  destination_url: string;
  alt_text: string;
  width: number;
  height: number;
  delivered: number | string;
}

function publicUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return "";
  return `${base}/storage/v1/object/public/ad-creatives/${path}`;
}

export interface ServeAdInput {
  placement: AdPlacementKind;
  index: number;
  /** Opaque per-page key: no campaign repeats inside one rendered page. */
  pageKey: string;
  /** Opaque per-session key: capped frequency, never a person identifier. */
  sessionKey: string;
}

export async function serveAd(input: ServeAdInput): Promise<AdServeResponse | null> {
  if (!PLACEMENTS.includes(input.placement)) return null;
  const client = privileged();
  if (!client) return null;

  const { data, error } = await client.rpc("ad_delivery_candidates", {
    p_window_days: ROTATION_WINDOW_DAYS,
  });
  if (error || !data) return null;

  const candidates = (data as CandidateRow[]).map<RotationCandidate>((row) => ({
    creativeId: row.creative_id,
    advertiserId: row.advertiser_id,
    delivered: Number(row.delivered) || 0,
  }));
  if (candidates.length === 0) return null;

  const ranked = rankCandidates(candidates);
  const chosen = ranked[0];
  if (!chosen) return null;

  const row = (data as CandidateRow[]).find(
    (candidate) => candidate.creative_id === chosen.creativeId,
  );
  if (!row) return null;

  const { data: impressionId, error: serveError } = await client.rpc(
    "record_ad_serve",
    {
      p_creative_id: row.creative_id,
      p_placement: input.placement,
      p_slot_index: input.index,
      p_session_key: input.sessionKey,
      p_page_key: input.pageKey,
    },
  );
  if (serveError || !impressionId) return null;

  return {
    creative: {
      id: row.creative_id,
      imageUrl: publicUrl(row.public_asset_path),
      destinationUrl: row.destination_url,
      altText: row.alt_text,
      width: row.width,
      height: row.height,
    },
    placement: { kind: input.placement, index: input.index },
    label: "Advertisement",
    impressionId: String(impressionId),
  };
}

export type AdEventType = "viewable" | "click" | "skip";

/** Idempotent event recording. Returns the approved destination for clicks. */
export async function recordAdEvent(
  impressionId: string,
  event: AdEventType,
): Promise<{ destinationUrl: string | null }> {
  const client = privileged();
  if (!client) return { destinationUrl: null };

  const { data, error } = await client.rpc("record_ad_event", {
    p_impression_id: impressionId,
    p_event: event,
  });
  if (error) return { destinationUrl: null };

  const destination =
    Array.isArray(data) && data.length > 0
      ? (data[0] as { destination_url: string | null }).destination_url
      : null;
  return { destinationUrl: destination ?? null };
}

/** Server-only safety net used by the reports and the session cap. */
export function sessionImpressionCap(): number {
  return MAX_IMPRESSIONS_PER_ADVERTISER_PER_SESSION;
}
