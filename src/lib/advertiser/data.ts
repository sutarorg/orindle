import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Advertiser read models.
 *
 * Every query is scoped to the authenticated advertiser's own row — the service
 * role is used server-side but the filter on `user_id` is what guarantees tenant
 * isolation. Nothing here is sampled, estimated or invented.
 */

export function advertiserConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function privilegedClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !secret) return null;
  return createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export interface AdvertiserProfileRow {
  id: string;
  companyName: string;
  websiteUrl: string;
  description: string;
  industry: string;
  contactName: string;
  contactEmail: string;
  countryCode: string;
  publicLabel: string | null;
  status: string;
}

export interface MembershipRow {
  status: string;
  amountCents: number;
  currency: string;
  periodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  customerId: string | null;
}

export interface CreativeRow {
  id: string;
  status: string;
  version: number;
  rejectionReason: string | null;
  destinationUrl: string | null;
  displayName: string | null;
  altText: string | null;
  publicAssetPath: string | null;
  createdAt: string;
}

export interface AdvertiserSnapshot {
  profile: AdvertiserProfileRow | null;
  membership: MembershipRow | null;
  creative: CreativeRow | null;
  capacity: { active: number; capacity: number; priceCents: number; currency: string };
  report: {
    served: number;
    viewable: number;
    clicked: number;
    skipped: number;
    days: Array<{ day: string; served: number; viewable: number; clicked: number }>;
  };
}

export async function loadAdvertiserSnapshot(userId: string): Promise<AdvertiserSnapshot> {
  const client = privilegedClient();
  const empty: AdvertiserSnapshot = {
    profile: null,
    membership: null,
    creative: null,
    capacity: { active: 0, capacity: 20, priceCents: 9900, currency: "USD" },
    report: { served: 0, viewable: 0, clicked: 0, skipped: 0, days: [] },
  };
  if (!client) return empty;

  const { data: profile } = await client
    .from("advertiser_profiles")
    .select("id, company_name, website_url, description, industry, contact_name, contact_email, country_code, public_label, status")
    .eq("user_id", userId)
    .maybeSingle();

  const settings = await client
    .from("advertising_settings")
    .select("capacity, monthly_price_cents, currency")
    .maybeSingle();

  const activeCount = await client
    .from("advertiser_memberships")
    .select("id", { count: "exact", head: true })
    .eq("status", "active");

  const capacity = {
    active: activeCount.count ?? 0,
    capacity: Number(settings.data?.capacity ?? 20),
    priceCents: Number(settings.data?.monthly_price_cents ?? 9900),
    currency: (settings.data?.currency as string) ?? "USD",
  };

  if (!profile) {
    return { ...empty, capacity };
  }

  const [membershipResult, creativeResult, statsResult] = await Promise.all([
    client
      .from("advertiser_memberships")
      .select("status, amount_cents, currency, period_end, cancel_at_period_end, dodo_customer_id")
      .eq("advertiser_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    client
      .from("ad_creatives")
      .select("id, status, current_version, rejection_reason, created_at, ad_creative_versions(version, public_asset_path, destination_url, display_name, alt_text)")
      .eq("advertiser_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    client
      .from("advertiser_daily_stats")
      .select("day, served, viewable, clicked, skipped")
      .eq("advertiser_id", profile.id)
      .order("day", { ascending: false })
      .limit(60),
  ]);

  const membershipRow = membershipResult.data;
  const creativeRow = creativeResult.data;
  const versions = (creativeRow?.ad_creative_versions ?? []) as
    | Array<{
        version: number;
        public_asset_path: string | null;
        destination_url: string;
        display_name: string;
        alt_text: string;
      }>
    | null;
  const current = versions?.find((entry) => entry.version === creativeRow?.current_version) ?? null;

  const days = (statsResult.data ?? []).map((row) => ({
    day: String(row.day).slice(0, 10),
    served: Number(row.served) || 0,
    viewable: Number(row.viewable) || 0,
    clicked: Number(row.clicked) || 0,
  }));

  return {
    profile: {
      id: profile.id as string,
      companyName: profile.company_name as string,
      websiteUrl: profile.website_url as string,
      description: profile.description as string,
      industry: profile.industry as string,
      contactName: profile.contact_name as string,
      contactEmail: profile.contact_email as string,
      countryCode: profile.country_code as string,
      publicLabel: (profile.public_label as string | null) ?? null,
      status: profile.status as string,
    },
    membership: membershipRow
      ? {
          status: membershipRow.status as string,
          amountCents: Number(membershipRow.amount_cents),
          currency: membershipRow.currency as string,
          periodEnd: (membershipRow.period_end as string | null) ?? null,
          cancelAtPeriodEnd: Boolean(membershipRow.cancel_at_period_end),
          customerId: (membershipRow.dodo_customer_id as string | null) ?? null,
        }
      : null,
    creative: creativeRow
      ? {
          id: creativeRow.id as string,
          status: creativeRow.status as string,
          version: Number(creativeRow.current_version),
          rejectionReason: (creativeRow.rejection_reason as string | null) ?? null,
          destinationUrl: current?.destination_url ?? null,
          displayName: current?.display_name ?? null,
          altText: current?.alt_text ?? null,
          publicAssetPath: current?.public_asset_path ?? null,
          createdAt: creativeRow.created_at as string,
        }
      : null,
    capacity,
    report: {
      served: days.reduce((sum, day) => sum + day.served, 0),
      viewable: days.reduce((sum, day) => sum + day.viewable, 0),
      clicked: days.reduce((sum, day) => sum + day.clicked, 0),
      skipped: (statsResult.data ?? []).reduce((sum, row) => sum + (Number(row.skipped) || 0), 0),
      days: days.slice(0, 14).reverse(),
    },
  };
}
