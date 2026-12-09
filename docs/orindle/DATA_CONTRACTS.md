# Orindle — Data Contracts (frontend ↔ Stage 4 backend)

Source of truth for TypeScript interfaces shared between Stage 1 (presentation) and
Stage 4 (Supabase persistence, APIs, ads, billing). Mirrored in code at
`src/lib/types.ts` and service interfaces at `src/lib/services/*`. Stage 4 may **extend**
these types with server-only fields; it must not break public field names without
updating this document and all consumers.

Rules:

- Only public-safe fields appear here. Never expose Supabase service keys, RLS bypass
  paths, Dodo secrets/webhook payloads, Gmail OAuth tokens, advertiser PII, or internal
  IDs that aid enumeration. Payment/provider IDs (`dodo_*`, internal uuids) are server-only.
- The public frontend never talks to Supabase/Dodo/Gmail directly — all through Next.js
  route handlers or server actions defined in Stage 4.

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

## 5. Contact form contract (Stage 4 → Gmail API)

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
  | { status: "sent"; messageId: string }               // ONLY after Gmail API accepts
  | { status: "validation_error"; fieldErrors: Partial<Record<keyof ContactSubmission, string>> }
  | { status: "rate_limited"; retryAfterSeconds: number }
  | { status: "not_connected" };                        // Stage 1 truthful state

// Delivery: Gmail API, server-side OAuth (web-server flow), single mailbox
// tejassutar.business@gmail.com. Resend is explicitly prohibited.
// No "sent" result may ever be returned before a real Gmail API success.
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

Stage 4 replaces the implementation with Supabase-backed queries (RLS: published content
readable by anon; drafts only via service role/admin) **without changing this interface**.

## 8. Explicitly out of scope for the public bundle

Dodo API keys and webhook secrets; Supabase `service_role` key; Gmail client secrets and
refresh tokens; advertiser billing records; raw analytics; admin/editorial workflow
statuses beyond what is rendered in Stage 2+ authenticated dashboards.


## Stage 2 admin contracts (partial)

`src/lib/admin-contracts.ts` defines explicit disconnected/error/ready results and preliminary article, metric, integration and service shapes. These are scaffolding, not connected to the admin views yet. Stage 4 must authorize all server calls, use private no-store caching, enforce RLS and add full editor, advertising, financial, import and reporting contracts. Never expose privileged provider credentials. Browser-side JSON checks are preliminary and do not substitute for trusted server validation.

## Stage 3 advertiser contracts

`src/lib/advertiser-contracts.ts` defines advertiser-safe profile, membership, creative, upload, report and billing shapes, plus explicit `ready`, `not_connected` and `error` service results. Profile and creative forms call the disconnected service and never transmit data. Reports and membership screens remain disconnected placeholders, not real data reads. No provider secrets, raw payment method data or cross-account records are returned. Stage 4 must implement authenticated per-user access, server-side validation of fields and decoded image bytes, safe destination handling, RLS/storage policies, Dodo checkout/portal and verified webhook processing; update UI from actual responses. Client validation is convenience only. CTR is undefined when the applicable denominator is zero. Viewability is ≥50% of display pixels for ≥1 continuous second where measurable; it remains an implementation target, not a measured result.
