# Orindle — Data Contracts

Source of truth for TypeScript interfaces shared between presentation and backend
(Supabase persistence, APIs, ads, billing). Mirrored in code at `src/lib/types.ts`,
`src/lib/admin/data.ts`, `src/lib/advertiser/data.ts` and `src/lib/ads/*`. Extend these
types with server-only fields; never break public field names without updating this
document and all consumers. Last updated 2026-12-09.

Rules:

- Only public-safe fields appear here. Never expose Supabase service keys, RLS bypass
  paths, Dodo secrets/webhook payloads, advertiser PII, or internal
  IDs that aid enumeration. Payment/provider IDs (`dodo_*`, internal uuids) are server-only.
- The public frontend never talks to Supabase/Dodo directly — all through Next.js
  route handlers or server actions.

## 1. Editorial content

```ts
export type ArticleStatus = "draft" | "review" | "scheduled" | "published";
// ^ admin-only lifecycle labels; ONLY "published" is ever rendered publicly

export interface ArticleSource {
  title: string;
  url: string;
  publisher?: string;
  accessedAt?: string; // ISO date
}

export interface ArticleAuthor {        // always the single editorial identity
  name: "Orindle Editorial Team";
  slug: "orindle-editorial-team";       // no author profile routes exist
}

export interface Article {
  slug: string;
  title: string;
  dek: string;                          // 1–2 sentence standfirst
  body: ArticleBlock[];                 // server-renderable structured body
  categorySlug: string;
  topicSlugs: string[];
  tags: string[];
  heroImage?: { src: string; alt: string; caption?: string; credit?: string; width: number; height: number };
  sources?: ArticleSource[];
  status: ArticleStatus;                // public queries filter to "published"
  publishedAt: string;                  // ISO
  updatedAt?: string;                   // materially-changed date only
  readingTimeMinutes: number;
  isTrending?: boolean;                 // Stage 4: derived from real analytics signal
  trendingScore?: number;               // server-side only
}

export type ArticleBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "quote"; text: string; attribution: string }
  | { type: "table"; caption?: string; headers: string[]; rows: string[][] }
  | { type: "image"; src: string; alt: string; caption?: string; credit?: string; width: number; height: number }
  | { type: "code"; language?: string; code: string }
  | { type: "adOpportunity"; id: string }; // comfort engine decides inclusion at serve time

export interface Category {
  slug: string;
  name: string;
  shortName: string;                    // nav label
  description: string;                  // unique editorial intro (static in Stage 1)
  intro: string;
}

export interface TopicCluster {
  slug: string;
  name: string;
  intro: string;                        // unique, indexable only with substance
  pillarArticleSlug?: string;           // Stage 4
  relatedCategorySlugs: string[];
}

export interface ArticleTag { slug: string; name: string; }

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
}
```

## 2. List / search responses

```ts
export interface ArticleListResponse extends Paginated<Article> {}

export interface SearchResult {
  slug: string;
  title: string;
  excerpt: string;
  categorySlug: string;
  publishedAt: string;
  readingTimeMinutes: number;
  thumb?: { src: string; alt: string };
  score?: number;                       // server-side only
}

export interface SearchResponse extends Paginated<SearchResult> {
  query: string;
}
```

## 3. Public-safe advertising fields

```ts
export interface AdCreative {
  id: string;                           // opaque, non-enumerable public ref
  imageUrl: string;
  destinationUrl: string;
  altText: string;
  width: number;
  height: number;
}

export type AdPlacementKind = "rail-left" | "rail-right" | "inline-article";

export interface AdPlacement {
  kind: AdPlacementKind;
  index: number;                        // rail slot 0–4, or inline opportunity 1–5
}

export interface AdServeResponse {
  creative: AdCreative | null;          // null → render AdSlotShell empty state
  placement: AdPlacement;
  label: "Advertisement";
  impressionId?: string;                // first-party, non-PII, rotating
}

// Advertiser-domain types below are for Stage 2/3 dashboards + Stage 4 backend.
// NOT rendered by the public site.
export interface AdMembership {         // $99 USD/month, max 20 active at launch
  status: "inactive" | "trialing" | "active" | "past_due" | "canceled";
  priceUsdMonthly: 99;
  renewsAt?: string;
}
```

## 4. Public site settings

```ts
export interface PublicSiteSettings {
  siteName: "Orindle News";
  domain: "https://orindle.com";
  byline: "Orindle Editorial Team";
  contactEmailPublic: "tejassutar.business@gmail.com";
  advertise: {
    monthlyPriceUsd: 99;
    maxActiveMemberships: 20;
    positionSelection: false;           // advertisers never pick a slot
    guarantees: false;                  // no reach/click guarantees
  };
  social?: { label: string; url: string }[];   // omitted until real accounts exist
}
```

## 5. Contact form contract (Supabase storage)

```ts
export interface ContactSubmission {
  name: string;                         // ≤ 120 chars
  email: string;                        // RFC-ish validation, ≤ 254 chars
  subject: "editorial" | "correction" | "partnership" | "advertising" | "general";
  message: string;                      // 20–5000 chars
  website?: string;                     // honeypot — must be empty; server rejects if filled
  pagePath?: string;
}

export type ContactSubmissionResult =
  | { status: "sent"; messageId: string }               // ONLY after the row is stored
  | { status: "validation_error"; fieldErrors: Partial<Record<keyof ContactSubmission, string>> }
  | { status: "rate_limited"; retryAfterSeconds: number }
  | { status: "not_connected" };                        // database not configured

// Delivery: POST /api/contact → Zod validation → per-IP rate limit (5 / 10 min)
// → honeypot check → insert into public.contact_submissions. No email vendor is
// used; the public page also shows a mailto: link to tejassutar.business@gmail.com.
// No "sent" result may ever be returned before the insert succeeds.
```

## 6. Auth contract (Stage 4 → Supabase Auth)

```ts
export type AuthFormMode = "login" | "signup" | "forgot-password";
export type AuthResult =
  | { status: "ok"; redirectTo?: string }
  | { status: "validation_error"; fieldErrors: Record<string, string> }
  | { status: "invalid_credentials" }
  | { status: "not_connected" };        // Stage 1 truthful state
// Admin accounts are provisioned server-side only; no self-registration path to admin.
// Google OAuth appears only when actually configured.
```

## 7. Service interfaces used by Stage 1

```ts
export interface ContentRepository {
  readonly mode: "empty" | "fixtures";   // fixtures ONLY when ORINDLE_ENABLE_TEST_FIXTURES=1
  listLatest(opts?: { page?: number; pageSize?: number; categorySlug?: string }): Promise<ArticleListResponse>;
  listTrending(limit?: number): Promise<Article[]>;        // empty until data-backed
  getBySlug(slug: string): Promise<Article | null>;
  related(article: Article, limit?: number): Promise<Article[]>;
  search(query: string, opts?: { type?: "all" | "news" | "guides" | "reviews" }): Promise<SearchResponse>;
  categories(): Promise<Category[]>;
  topics(): Promise<TopicCluster[]>;
}
```

The production implementation is Supabase-backed (RLS: published content readable by anon;
drafts only via service role/admin) **without changing this interface**.

## 8. Explicitly out of scope for the public bundle

Dodo API keys and webhook secrets; Supabase `service_role` key;
refresh tokens; advertiser billing records; raw ad-ledger rows; admin/editorial
workflow internals beyond what is rendered in the authenticated dashboards.


## Stage 2 admin contracts (partial)

`src/lib/admin/data.ts` holds the live read models used by the admin sections:
`loadOverview`, `loadArticles`, `loadCreatives`, `loadMemberships`, `loadDelivery`,
`loadSeoAudit`, `loadSettings`, `loadContactSubmissions`. Each returns
`{state: "ready" | "unconfigured", data}` and queries Supabase directly (server-only,
never cached, never shared between users). Metrics expose their calculation definition in
the UI. `src/lib/admin-contracts.ts` remains as the legacy scaffold and is not imported by
any page.

## Ads delivery contracts (2026-12-09)

```ts
// GET /api/ads/serve?placement=rail-left|rail-right|inline-article
//                      &slot=0..9&page=<opaque>&session=<opaque>
// 200 → { creative: { id, imageUrl, destinationUrl, altText, width, height },
//         placement: { kind, index }, label: "Advertisement", impressionId } | { creative: null }
// 400 invalid_request · 429 rate_limited · 5xx never leaks internals

// POST /api/ads/event   { type: "viewable" | "skip", impressionId: uuid }
// GET  /api/ads/click?i=<impressionId> → 302 to the *stored approved* destination

// First-party ledger: served (row insert), viewable/skip/click (idempotent updates,
// monotonic timestamps). House creative is never recorded as paid delivery.
```

## Master Prompt contracts

```ts
// GET  /api/admin/editorial/master-prompt → { prompt, version, updatedAt,
//      generatedAt, counts, templateBody }   (admin only, no-store)
// POST /api/admin/editorial/master-prompt { body: string (50–40 000 chars) }
//      → { saved: true, version, savedAt }    (creates the next active version)

// Composition (pure): buildMasterPrompt(context) in
// src/lib/editorial/master-prompt.ts — 10 articles, media limit 10, archive,
// batches, draft queue, memory, coverage gaps, execution timestamp.
```

## Stage 3 advertiser contracts

`src/lib/advertiser-contracts.ts` defines advertiser-safe profile, membership, creative, upload, report and billing shapes, plus explicit `ready`, `not_connected` and `error` service results. Profile and creative forms call the disconnected service and never transmit data. Reports and membership screens remain disconnected placeholders, not real data reads. No provider secrets, raw payment method data or cross-account records are returned. Stage 4 must implement authenticated per-user access, server-side validation of fields and decoded image bytes, safe destination handling, RLS/storage policies, Dodo checkout/portal and verified webhook processing; update UI from actual responses. Client validation is convenience only. CTR is undefined when the applicable denominator is zero. Viewability is ≥50% of display pixels for ≥1 continuous second where measurable; it remains an implementation target, not a measured result.
