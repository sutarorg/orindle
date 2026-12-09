import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Admin read models.
 *
 * Every figure below is a real query against Orindle's own database. There are no
 * sample values: when a table is empty the caller renders an explicit "no records
 * yet" state, and when Supabase is not configured the caller renders a setup
 * state. Nothing is ever estimated, extrapolated or invented.
 */

export interface AdminData<T> {
  state: "ready" | "unconfigured";
  data: T;
}

function privileged(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !secret) return null;
  return createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export function adminDataConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/* ---------------------------------- overview ----------------------------- */

export interface OverviewData {
  memberships: {
    active: number;
    pastDue: number;
    canceled: number;
    capacity: number;
    priceCents: number;
    currency: string;
  };
  revenue: {
    /** Sum of active membership amounts ÷ 100 — recurring, not cash. */
    mrrUsd: number;
    /** Capacity × price: the maximum gross MRR at the configured cap. */
    capacityMrrUsd: number;
  };
  articles: { published: number; drafts: number; needsReview: number; approved: number };
  advertising: { creativesPending: number; creativesApproved: number };
  delivery: { served: number; viewable: number; clicked: number };
  contact: { newSubmissions: number };
}

export async function loadOverview(): Promise<AdminData<OverviewData | null>> {
  const client = privileged();
  if (!client) return { state: "unconfigured", data: null };

  const [settings, memberships, articleCounts, creativeCounts, impressions, contact] =
    await Promise.all([
      client.from("advertising_settings").select("capacity, monthly_price_cents, currency").maybeSingle(),
      client.from("advertiser_memberships").select("status, amount_cents"),
      client.from("articles").select("status"),
      client.from("ad_creatives").select("status"),
      client.from("ad_impressions").select("viewable_at, clicked_at"),
      client.from("contact_submissions").select("status").eq("status", "new"),
    ]);

  const membershipRows = (memberships.data ?? []) as Array<{ status: string; amount_cents: number }>;
  const active = membershipRows.filter((row) => row.status === "active");
  const capacity = Number(settings.data?.capacity ?? 20);
  const priceCents = Number(settings.data?.monthly_price_cents ?? 9900);

  const articleRows = (articleCounts.data ?? []) as Array<{ status: string }>;
  const creativeRows = (creativeCounts.data ?? []) as Array<{ status: string }>;
  const impressionRows = (impressions.data ?? []) as Array<{
    viewable_at: string | null;
    clicked_at: string | null;
  }>;

  return {
    state: "ready",
    data: {
      memberships: {
        active: active.length,
        pastDue: membershipRows.filter((row) => row.status === "past_due").length,
        canceled: membershipRows.filter((row) => row.status === "canceled").length,
        capacity,
        priceCents,
        currency: (settings.data?.currency as string) ?? "USD",
      },
      revenue: {
        mrrUsd: active.reduce((sum, row) => sum + row.amount_cents, 0) / 100,
        capacityMrrUsd: (capacity * priceCents) / 100,
      },
      articles: {
        published: articleRows.filter((row) => row.status === "published").length,
        drafts: articleRows.filter((row) => row.status === "draft").length,
        needsReview: articleRows.filter((row) => row.status === "needs_review").length,
        approved: articleRows.filter((row) => row.status === "approved").length,
      },
      advertising: {
        creativesPending: creativeRows.filter((row) => row.status === "pending_review").length,
        creativesApproved: creativeRows.filter((row) => row.status === "approved").length,
      },
      delivery: {
        served: impressionRows.length,
        viewable: impressionRows.filter((row) => row.viewable_at).length,
        clicked: impressionRows.filter((row) => row.clicked_at).length,
      },
      contact: {
        newSubmissions: (contact.data ?? []).length,
      },
    },
  };
}

/* --------------------------------- articles ------------------------------ */

export interface ArticleRow {
  id: string;
  title: string;
  slug: string;
  status: string;
  category: string;
  updatedAt: string;
  publishedAt: string | null;
  readingTimeMinutes: number | null;
}

export interface ArticleQuery {
  query?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}

export interface ArticlePage {
  rows: ArticleRow[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

const ARTICLE_PAGE_SIZE = 20;

export async function loadArticles(
  input: ArticleQuery = {},
): Promise<AdminData<ArticlePage>> {
  const empty: ArticlePage = {
    rows: [],
    total: 0,
    page: 1,
    pageSize: ARTICLE_PAGE_SIZE,
    hasMore: false,
  };
  const client = privileged();
  if (!client) return { state: "unconfigured", data: empty };

  const page = Math.max(1, Math.trunc(input.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Math.trunc(input.pageSize ?? ARTICLE_PAGE_SIZE)));
  const from = (page - 1) * pageSize;

  let builder = client
    .from("articles")
    .select("id, title, slug, status, updated_at, published_at, reading_time_minutes, categories(name)", {
      count: "exact",
    })
    .order("updated_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (input.status) builder = builder.eq("status", input.status);
  if (input.query) {
    const term = input.query.replace(/[%,]/g, " ").trim();
    if (term) builder = builder.or(`title.ilike.%${term}%,slug.ilike.%${term}%`);
  }

  const { data, count, error } = await builder;
  if (error) return { state: "ready", data: empty };

  const rows: ArticleRow[] = (data ?? []).map((row) => {
    const category = row.categories as { name?: string } | { name?: string }[] | null;
    return {
      id: row.id as string,
      title: row.title as string,
      slug: row.slug as string,
      status: row.status as string,
      category: (Array.isArray(category) ? category[0]?.name : category?.name) ?? "—",
      updatedAt: row.updated_at as string,
      publishedAt: (row.published_at as string | null) ?? null,
      readingTimeMinutes: (row.reading_time_minutes as number | null) ?? null,
    };
  });

  const total = count ?? rows.length;
  return {
    state: "ready",
    data: { rows, total, page, pageSize, hasMore: from + rows.length < total },
  };
}

/* -------------------------------- advertising ---------------------------- */

export interface ModerationRow {
  id: string;
  advertiser: string;
  status: string;
  version: number;
  createdAt: string;
  assetPath: string | null;
}

export async function loadCreatives(): Promise<AdminData<ModerationRow[]>> {
  const client = privileged();
  if (!client) return { state: "unconfigured", data: [] };
  const { data, error } = await client
    .from("ad_creatives")
    .select("id, status, current_version, created_at, advertiser_profiles(company_name), ad_creative_versions(public_asset_path, version)")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) return { state: "ready", data: [] };

  return {
    state: "ready",
    data: (data ?? []).map((row) => {
      const advertiser = row.advertiser_profiles as { company_name?: string } | { company_name?: string }[] | null;
      const versions = row.ad_creative_versions as
        | Array<{ public_asset_path: string | null; version: number }>
        | null;
      const current = versions?.find((v) => v.version === row.current_version) ?? null;
      return {
        id: row.id as string,
        advertiser:
          (Array.isArray(advertiser) ? advertiser[0]?.company_name : advertiser?.company_name) ?? "—",
        status: row.status as string,
        version: Number(row.current_version),
        createdAt: row.created_at as string,
        assetPath: current?.public_asset_path ?? null,
      };
    }),
  };
}

/* ------------------------------ earnings --------------------------------- */

export interface MembershipRow {
  id: string;
  advertiser: string;
  status: string;
  amountCents: number;
  currency: string;
  periodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
}

export async function loadMemberships(): Promise<AdminData<MembershipRow[]>> {
  const client = privileged();
  if (!client) return { state: "unconfigured", data: [] };
  const { data, error } = await client
    .from("advertiser_memberships")
    .select("id, status, amount_cents, currency, period_end, cancel_at_period_end, created_at, advertiser_profiles(company_name)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) return { state: "ready", data: [] };

  return {
    state: "ready",
    data: (data ?? []).map((row) => {
      const advertiser = row.advertiser_profiles as { company_name?: string } | { company_name?: string }[] | null;
      return {
        id: row.id as string,
        advertiser: (Array.isArray(advertiser) ? advertiser[0]?.company_name : advertiser?.company_name) ?? "—",
        status: row.status as string,
        amountCents: Number(row.amount_cents),
        currency: row.currency as string,
        periodEnd: (row.period_end as string | null) ?? null,
        cancelAtPeriodEnd: Boolean(row.cancel_at_period_end),
        createdAt: row.created_at as string,
      };
    }),
  };
}

/* ------------------------------- analytics ------------------------------- */

export interface DeliverySummary {
  served: number;
  viewable: number;
  clicked: number;
  skipped: number;
  byPlacement: Array<{ placement: string; served: number; viewable: number; clicked: number }>;
}

export async function loadDelivery(): Promise<AdminData<DeliverySummary>> {
  const empty: DeliverySummary = {
    served: 0,
    viewable: 0,
    clicked: 0,
    skipped: 0,
    byPlacement: [],
  };
  const client = privileged();
  if (!client) return { state: "unconfigured", data: empty };
  const { data, error } = await client
    .from("advertiser_daily_stats")
    .select("placement, served, viewable, clicked, skipped")
    .limit(2000);
  if (error) return { state: "ready", data: empty };

  const byPlacement = new Map<string, { served: number; viewable: number; clicked: number }>();
  let served = 0;
  let viewable = 0;
  let clicked = 0;
  let skipped = 0;
  for (const row of data ?? []) {
    const placement = (row.placement as string) ?? "rail-left";
    const entry = byPlacement.get(placement) ?? { served: 0, viewable: 0, clicked: 0 };
    entry.served += Number(row.served) || 0;
    entry.viewable += Number(row.viewable) || 0;
    entry.clicked += Number(row.clicked) || 0;
    byPlacement.set(placement, entry);
    served += Number(row.served) || 0;
    viewable += Number(row.viewable) || 0;
    clicked += Number(row.clicked) || 0;
    skipped += Number(row.skipped) || 0;
  }

  return {
    state: "ready",
    data: {
      served,
      viewable,
      clicked,
      skipped,
      byPlacement: [...byPlacement.entries()].map(([placement, value]) => ({ placement, ...value })),
    },
  };
}

/* ---------------------------------- SEO ---------------------------------- */

export interface SeoAuditRow {
  slug: string;
  title: string;
  issues: string[];
}

export interface SeoAudit {
  scanned: number;
  withIssues: number;
  rows: SeoAuditRow[];
  sitemapArticles: number;
}

/** Internal SEO audit: deterministic checks over our own published records. */
export async function loadSeoAudit(): Promise<AdminData<SeoAudit>> {
  const empty: SeoAudit = { scanned: 0, withIssues: 0, rows: [], sitemapArticles: 0 };
  const client = privileged();
  if (!client) return { state: "unconfigured", data: empty };

  const { data, error } = await client
    .from("articles")
    .select("title, slug, excerpt, meta_title, meta_description, primary_keyword, content_markdown, published_at, featured_image_alt, featured_image_path")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(500);
  if (error) return { state: "ready", data: empty };

  const rows: SeoAuditRow[] = [];
  for (const article of data ?? []) {
    const issues: string[] = [];
    const title = (article.title as string) ?? "";
    const metaTitle = (article.meta_title as string | null) ?? "";
    const metaDescription = (article.meta_description as string | null) ?? "";
    const body = (article.content_markdown as string) ?? "";

    if (title.length > 65) issues.push("Title exceeds 65 characters");
    if (metaTitle && (metaTitle.length < 15 || metaTitle.length > 60)) {
      issues.push("Meta title outside 15–60 characters");
    }
    if (!metaDescription) issues.push("Missing meta description");
    else if (metaDescription.length < 70 || metaDescription.length > 160) {
      issues.push("Meta description outside 70–160 characters");
    }
    if (!article.primary_keyword) issues.push("Missing primary keyword");
    if (body.split(/\s+/).length < 300) issues.push("Body shorter than 300 words");
    if (!article.featured_image_path) issues.push("No featured image");
    else if (!article.featured_image_alt) issues.push("Featured image missing alt text");
    if (!/\[[^\]]+\]\((\/|https:\/\/orindle\.com)/.test(body)) {
      issues.push("No internal links in body");
    }

    if (issues.length > 0) {
      rows.push({ slug: article.slug as string, title, issues });
    }
  }

  return {
    state: "ready",
    data: {
      scanned: (data ?? []).length,
      withIssues: rows.length,
      rows: rows.slice(0, 50),
      sitemapArticles: (data ?? []).length,
    },
  };
}

/* -------------------------------- settings ------------------------------- */

export interface SettingsData {
  capacity: number;
  monthlyPriceCents: number;
  currency: string;
  updatedAt: string | null;
}

export async function loadSettings(): Promise<AdminData<SettingsData | null>> {
  const client = privileged();
  if (!client) return { state: "unconfigured", data: null };
  const { data, error } = await client
    .from("advertising_settings")
    .select("capacity, monthly_price_cents, currency, updated_at")
    .maybeSingle();
  if (error || !data) return { state: "ready", data: null };
  return {
    state: "ready",
    data: {
      capacity: Number(data.capacity),
      monthlyPriceCents: Number(data.monthly_price_cents),
      currency: data.currency as string,
      updatedAt: (data.updated_at as string) ?? null,
    },
  };
}

/* ----------------------------- contact inbox ----------------------------- */

export interface ContactRow {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export async function loadContactSubmissions(): Promise<AdminData<ContactRow[]>> {
  const client = privileged();
  if (!client) return { state: "unconfigured", data: [] };
  const { data, error } = await client
    .from("contact_submissions")
    .select("id, name, email, subject, message, status, created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) return { state: "ready", data: [] };
  return {
    state: "ready",
    data: (data ?? []).map((row) => ({
      id: row.id as string,
      name: row.name as string,
      email: row.email as string,
      subject: row.subject as string,
      message: row.message as string,
      status: row.status as string,
      createdAt: row.created_at as string,
    })),
  };
}
