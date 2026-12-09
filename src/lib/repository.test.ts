import { afterEach, describe, expect, it } from "vitest";
import { FIXTURE_ARTICLES } from "@/lib/fixtures";
import { getContentRepository } from "@/lib/repository";
import { CATEGORIES, TOPICS } from "@/lib/content";

afterEach(() => {
  delete process.env.ORINDLE_ENABLE_TEST_FIXTURES;
});

describe("repository — default (production) mode", () => {
  it("is 'empty' when the fixture flag is unset", () => {
    delete process.env.ORINDLE_ENABLE_TEST_FIXTURES;
    expect(getContentRepository().mode).toBe("empty");
  });

  it("returns no articles, no trending and no search results", async () => {
    const repo = getContentRepository();
    const [latest, trending, search, bySlug] = await Promise.all([
      repo.listLatest(),
      repo.listTrending(),
      repo.search("anything"),
      repo.getBySlug("fixture-small-models-move-onto-devices"),
    ]);
    expect(latest.items).toEqual([]);
    expect(latest.total).toBe(0);
    expect(latest.hasMore).toBe(false);
    expect(trending).toEqual([]);
    expect(search.items).toEqual([]);
    expect(bySlug).toBeNull();
  });

  it("still exposes the real static category/topic catalog", async () => {
    const repo = getContentRepository();
    expect((await repo.categories()).length).toBe(CATEGORIES.length);
    expect((await repo.topics()).length).toBe(TOPICS.length);
    expect(await repo.categoryBySlug("ai-technology")).toBeTruthy();
    expect(await repo.categoryBySlug("nope")).toBeNull();
  });
});

describe("repository — fixture (test) mode", () => {
  it("activates only via the test env var", () => {
    process.env.ORINDLE_ENABLE_TEST_FIXTURES = "1";
    expect(getContentRepository().mode).toBe("fixtures");
  });

  it("lists, paginates and filters fixtures", async () => {
    process.env.ORINDLE_ENABLE_TEST_FIXTURES = "1";
    const repo = getContentRepository();
    const page1 = await repo.listLatest({ page: 1, pageSize: 5 });
    expect(page1.items.length).toBe(5);
    expect(page1.total).toBe(FIXTURE_ARTICLES.length);
    expect(page1.hasMore).toBe(true);

    const page2 = await repo.listLatest({ page: 2, pageSize: 5 });
    expect(page2.items[0]?.slug).not.toBe(page1.items[0]?.slug);

    const filtered = await repo.listLatest({ categorySlug: "marketing-ecommerce" });
    expect(filtered.items.length).toBeGreaterThan(0);
    expect(filtered.items.every((a) => a.categorySlug === "marketing-ecommerce")).toBe(true);
  });

  it("fetches by slug and returns related stories", async () => {
    process.env.ORINDLE_ENABLE_TEST_FIXTURES = "1";
    const repo = getContentRepository();
    const article = await repo.getBySlug("fixture-small-models-move-onto-devices");
    expect(article).toBeTruthy();
    const related = await repo.related(article!, 3);
    expect(related.length).toBeGreaterThan(0);
    expect(related.every((a) => a.slug !== article!.slug)).toBe(true);
  });

  it("searches titles/deks and applies type filters", async () => {
    process.env.ORINDLE_ENABLE_TEST_FIXTURES = "1";
    const repo = getContentRepository();
    const all = await repo.search("invoice");
    expect(all.items.length).toBeGreaterThan(0);
    const guides = await repo.search("", { type: "guides" });
    expect(guides.items.every((r) => r.contentType === "guide")).toBe(true);
    const none = await repo.search("zzzznotfoundzzz");
    expect(none.items).toEqual([]);
  });

  it("provides trending fixtures (test data only)", async () => {
    process.env.ORINDLE_ENABLE_TEST_FIXTURES = "1";
    const trending = await getContentRepository().listTrending(4);
    expect(trending.length).toBe(4);
  });
});

describe("fixture data integrity", () => {
  it("has unique slugs", () => {
    const slugs = FIXTURE_ARTICLES.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("every fixture is published, complete and points at real categories", () => {
    const categorySlugs = new Set(CATEGORIES.map((c) => c.slug));
    const topicSlugs = new Set(TOPICS.map((t) => t.slug));
    for (const a of FIXTURE_ARTICLES) {
      expect(a.status).toBe("published");
      expect(a.slug.startsWith("fixture-")).toBe(true);
      expect(categorySlugs.has(a.categorySlug)).toBe(true);
      expect(a.topicSlugs.every((t) => topicSlugs.has(t))).toBe(true);
      expect(a.title.length).toBeGreaterThan(10);
      expect(a.dek.length).toBeGreaterThan(20);
      expect(a.body.length).toBeGreaterThan(0);
      expect(a.readingTimeMinutes).toBeGreaterThanOrEqual(1);
      expect(Number.isNaN(Date.parse(a.publishedAt))).toBe(false);
    }
  });

  it("spreads fixtures across all five categories", () => {
    const covered = new Set(FIXTURE_ARTICLES.map((a) => a.categorySlug));
    expect(covered.size).toBe(CATEGORIES.length);
  });
});
