import "server-only";

import type {
  Article,
  ArticleListResponse,
  Category,
  ContentRepository,
  ListOptions,
  SearchResponse,
  SearchResult,
  TopicCluster,
} from "./types";
import { CATEGORIES, TOPICS } from "./content";
import { FIXTURE_ARTICLES } from "./fixtures";
import { bodyToPlainText, truncate } from "./format";

/**
 * Content repository for the public frontend.
 *
 * Stage 1 ships two modes:
 *  - "empty"    (default, production): every list/search returns zero items so pages
 *               render truthful empty states. No fabricated content, ever.
 *  - "fixtures" (test environments only): sample articles used to QA populated UI.
 *               Enabled ONLY when ORINDLE_ENABLE_TEST_FIXTURES=1; a visible banner is
 *               rendered in the shell whenever this mode is active.
 *
 * Stage 4 swaps this implementation for Supabase-backed queries without changing the
 * ContentRepository interface (docs/orindle/DATA_CONTRACTS.md §7).
 */

const DEFAULT_PAGE_SIZE = 12;

function fixturesEnabled(): boolean {
  return process.env.ORINDLE_ENABLE_TEST_FIXTURES === "1";
}

function emptyPage<T>(
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
): {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
} {
  return { items: [], page, pageSize, total: 0, hasMore: false };
}

function sortNewest(a: Article, b: Article): number {
  return b.publishedAt.localeCompare(a.publishedAt);
}

function paginate(articles: Article[], opts?: ListOptions): ArticleListResponse {
  const page = Math.max(1, opts?.page ?? 1);
  const pageSize = opts?.pageSize ?? DEFAULT_PAGE_SIZE;
  const start = (page - 1) * pageSize;
  const items = articles.slice(start, start + pageSize);
  return {
    items,
    page,
    pageSize,
    total: articles.length,
    hasMore: start + items.length < articles.length,
  };
}

function toSearchResult(a: Article): SearchResult {
  const text = bodyToPlainText(a.body);
  const slug = a.slug.replace(/^fixture-/, "");
  const contentType: SearchResult["contentType"] =
    slug.startsWith("guide") || slug.startsWith("how-")
      ? "guide"
      : slug.startsWith("review")
        ? "review"
        : "news";
  return {
    slug: a.slug,
    title: a.title,
    excerpt: truncate(a.dek || text, 180),
    categorySlug: a.categorySlug,
    publishedAt: a.publishedAt,
    readingTimeMinutes: a.readingTimeMinutes,
    contentType,
  };
}

class EmptyRepository implements ContentRepository {
  readonly mode = "empty" as const;

  async listLatest(opts?: ListOptions): Promise<ArticleListResponse> {
    return emptyPage<Article>(opts?.page, opts?.pageSize);
  }

  async listTrending(): Promise<Article[]> {
    // Trending requires real audience signals (Stage 4 analytics). Never faked.
    return [];
  }

  async getBySlug(): Promise<Article | null> {
    return null;
  }

  async related(): Promise<Article[]> {
    return [];
  }

  async search(query: string): Promise<SearchResponse> {
    return { ...emptyPage<SearchResult>(), query };
  }

  async categories(): Promise<Category[]> {
    return CATEGORIES;
  }

  async topics(): Promise<TopicCluster[]> {
    return TOPICS;
  }

  async categoryBySlug(slug: string): Promise<Category | null> {
    return CATEGORIES.find((c) => c.slug === slug) ?? null;
  }

  async topicBySlug(slug: string): Promise<TopicCluster | null> {
    return TOPICS.find((t) => t.slug === slug) ?? null;
  }
}

class FixtureRepository implements ContentRepository {
  readonly mode = "fixtures" as const;

  private published(opts?: ListOptions): Article[] {
    const filtered = FIXTURE_ARTICLES.filter(
      (a) =>
        a.status === "published" &&
        (!opts?.categorySlug || a.categorySlug === opts.categorySlug),
    ).sort(sortNewest);
    return filtered;
  }

  async listLatest(opts?: ListOptions): Promise<ArticleListResponse> {
    return paginate(this.published(opts), opts);
  }

  async listTrending(limit = 4): Promise<Article[]> {
    // Fixture mode only: stable, clearly-labelled sample ordering for QA.
    return FIXTURE_ARTICLES.filter((a) => a.status === "published")
      .sort((a, b) => b.readingTimeMinutes - a.readingTimeMinutes)
      .slice(0, limit);
  }

  async getBySlug(slug: string): Promise<Article | null> {
    return FIXTURE_ARTICLES.find((a) => a.slug === slug) ?? null;
  }

  async related(article: Article, limit = 3): Promise<Article[]> {
    const sameCategory = FIXTURE_ARTICLES.filter(
      (a) =>
        a.slug !== article.slug &&
        a.status === "published" &&
        a.categorySlug === article.categorySlug,
    );
    const sameTopic = FIXTURE_ARTICLES.filter(
      (a) =>
        a.slug !== article.slug &&
        a.status === "published" &&
        a.categorySlug !== article.categorySlug &&
        a.topicSlugs.some((t) => article.topicSlugs.includes(t)),
    );
    return [...sameCategory, ...sameTopic].slice(0, limit);
  }

  async search(
    query: string,
    opts?: { type?: "all" | "news" | "guides" | "reviews" },
  ): Promise<SearchResponse> {
    const q = query.trim().toLowerCase();
    let results = FIXTURE_ARTICLES.filter((a) => a.status === "published").map(
      toSearchResult,
    );
    if (q) {
      results = results.filter((r) =>
        `${r.title} ${r.excerpt} ${r.categorySlug}`
          .toLowerCase()
          .includes(q),
      );
    }
    if (opts?.type && opts.type !== "all") {
      results = results.filter((r) => r.contentType === opts.type);
    }
    const page = 1;
    const pageSize = DEFAULT_PAGE_SIZE;
    return {
      items: results.slice(0, pageSize),
      page,
      pageSize,
      total: results.length,
      hasMore: results.length > pageSize,
      query,
    };
  }

  async categories(): Promise<Category[]> {
    return CATEGORIES;
  }

  async topics(): Promise<TopicCluster[]> {
    return TOPICS;
  }

  async categoryBySlug(slug: string): Promise<Category | null> {
    return CATEGORIES.find((c) => c.slug === slug) ?? null;
  }

  async topicBySlug(slug: string): Promise<TopicCluster | null> {
    return TOPICS.find((t) => t.slug === slug) ?? null;
  }
}

export function getContentRepository(): ContentRepository {
  return fixturesEnabled() ? new FixtureRepository() : new EmptyRepository();
}

export function isFixtureMode(): boolean {
  return fixturesEnabled();
}
