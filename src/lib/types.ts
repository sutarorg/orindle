/**
 * Orindle public data contracts.
 * Mirror of docs/orindle/DATA_CONTRACTS.md — Stage 4 extends, never silently breaks.
 */

export type ArticleStatus = "draft" | "review" | "scheduled" | "published";

export interface ArticleSource {
  title: string;
  url: string;
  publisher?: string;
  accessedAt?: string;
}

export interface ArticleAuthor {
  name: "Orindle Editorial Team";
  slug: "orindle-editorial-team";
}

export const EDITORIAL_BYLINE: ArticleAuthor = {
  name: "Orindle Editorial Team",
  slug: "orindle-editorial-team",
};

export type ArticleBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "quote"; text: string; attribution: string }
  | { type: "table"; caption?: string; headers: string[]; rows: string[][] }
  | {
      type: "image";
      src: string;
      alt: string;
      caption?: string;
      credit?: string;
      width: number;
      height: number;
    }
  | { type: "code"; language?: string; code: string }
  | { type: "adOpportunity"; id: string };

export interface ArticleHeroImage {
  src: string;
  alt: string;
  caption?: string;
  credit?: string;
  width: number;
  height: number;
}

export interface Article {
  slug: string;
  title: string;
  dek: string;
  body: ArticleBlock[];
  categorySlug: string;
  topicSlugs: string[];
  tags: string[];
  heroImage?: ArticleHeroImage;
  sources?: ArticleSource[];
  status: ArticleStatus;
  publishedAt: string;
  updatedAt?: string;
  readingTimeMinutes: number;
  isTrending?: boolean;
}

export interface Category {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  intro: string;
}

export interface TopicCluster {
  slug: string;
  name: string;
  intro: string;
  pillarArticleSlug?: string;
  relatedCategorySlugs: string[];
}

export interface ArticleTag {
  slug: string;
  name: string;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
}

export type ArticleListResponse = Paginated<Article>;

export interface SearchResult {
  slug: string;
  title: string;
  excerpt: string;
  categorySlug: string;
  publishedAt: string;
  readingTimeMinutes: number;
  contentType: "news" | "guide" | "review";
}

export interface SearchResponse extends Paginated<SearchResult> {
  query: string;
}

/* ---------- Advertising (public-safe) ---------- */

export interface AdCreative {
  id: string;
  imageUrl: string;
  destinationUrl: string;
  altText: string;
  width: number;
  height: number;
}

export type AdPlacementKind = "rail-left" | "rail-right" | "inline-article";

export interface AdPlacement {
  kind: AdPlacementKind;
  index: number;
}

export interface AdServeResponse {
  creative: AdCreative | null;
  placement: AdPlacement;
  label: "Advertisement";
  impressionId?: string;
}

/* ---------- Site settings ---------- */

export interface PublicSiteSettings {
  siteName: "Orindle News";
  domain: "https://orindle.com";
  byline: "Orindle Editorial Team";
  contactEmailPublic: "tejassutar.business@gmail.com";
  advertise: {
    monthlyPriceUsd: 99;
    maxActiveMemberships: 20;
    positionSelection: false;
    guarantees: false;
  };
}

/* ---------- Contact / auth integration contracts ---------- */

export type ContactSubject =
  | "editorial"
  | "correction"
  | "partnership"
  | "advertising"
  | "general";

export interface ContactSubmission {
  name: string;
  email: string;
  subject: ContactSubject;
  message: string;
  website?: string;
  pagePath?: string;
}

export type ContactSubmissionResult =
  | { status: "sent"; messageId: string }
  | {
      status: "validation_error";
      fieldErrors: Partial<Record<keyof ContactSubmission, string>>;
    }
  | { status: "rate_limited"; retryAfterSeconds: number }
  | { status: "not_connected" };

export type AuthFormMode = "login" | "signup" | "forgot-password";

export type AuthResult =
  | { status: "ok"; redirectTo?: string }
  | { status: "validation_error"; fieldErrors: Record<string, string> }
  | { status: "invalid_credentials" }
  | { status: "rate_limited"; retryAfterSeconds: number }
  | { status: "confirm_email" }
  | { status: "not_connected" };

/* ---------- Repository ---------- */

export interface ListOptions {
  page?: number;
  pageSize?: number;
  categorySlug?: string;
}

export interface ContentRepository {
  readonly mode: "empty" | "fixtures";
  listLatest(opts?: ListOptions): Promise<ArticleListResponse>;
  listTrending(limit?: number): Promise<Article[]>;
  getBySlug(slug: string): Promise<Article | null>;
  related(article: Article, limit?: number): Promise<Article[]>;
  search(
    query: string,
    opts?: { type?: "all" | "news" | "guides" | "reviews" },
  ): Promise<SearchResponse>;
  categories(): Promise<Category[]>;
  topics(): Promise<TopicCluster[]>;
  categoryBySlug(slug: string): Promise<Category | null>;
  topicBySlug(slug: string): Promise<TopicCluster | null>;
}
