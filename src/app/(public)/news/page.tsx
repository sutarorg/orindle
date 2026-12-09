import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CATEGORIES } from "@/lib/content";
import { getContentRepository } from "@/lib/repository";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import StoryCard from "@/components/stories/StoryCard";
import { EmptyState, Pagination } from "@/components/ui";

export const metadata: Metadata = pageMetadata({
  title: "Latest News",
  description:
    "Chronological, scan-friendly news from Orindle News covering AI, technology, software, business and the future of work.",
  path: "/news",
});

type SearchParams = Promise<{ category?: string; page?: string }>;

const PAGE_SIZE = 10;

function parsePage(raw?: string): number {
  const n = Number.parseInt(raw ?? "1", 10);
  return Number.isFinite(n) && n >= 1 ? n : 1;
}

async function NewsFeed({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const categorySlug = params.category?.trim() || undefined;
  const page = parsePage(params.page);
  const repo = getContentRepository();

  const activeCategory = categorySlug
    ? (await repo.categories()).find((c) => c.slug === categorySlug)
    : undefined;

  if (categorySlug && !activeCategory) {
    return (
      <EmptyState
        title="Unknown section"
        description="That category doesn't exist. Try one of the sections below instead."
        action={{ href: "/news", label: "Back to all news" }}
      />
    );
  }

  const result = await repo.listLatest({ page, pageSize: PAGE_SIZE, categorySlug });

  const chips = [
    { slug: undefined, label: "All" },
    ...CATEGORIES.map((c) => ({ slug: c.slug, label: c.shortName })),
  ];

  return (
    <>
      {/* Category filters — real links, horizontally scrollable on mobile */}
      <nav aria-label="Filter news by section" className="mb-6">
        <ul className="chip-row">
          {chips.map((chip) => {
            const active = (chip.slug ?? undefined) === (categorySlug ?? undefined);
            const href = chip.slug ? `/news?category=${chip.slug}` : "/news";
            return (
              <li key={chip.label} className="shrink-0">
                <Link
                  href={href}
                  aria-current={active ? "true" : undefined}
                  className={`inline-flex min-h-10 items-center rounded-[5px] border px-3.5 text-[13px] font-semibold transition-colors ${
                    active
                      ? "border-accent bg-accent text-white"
                      : "border-line bg-surface text-ink-secondary hover:border-accent hover:text-accent"
                  }`}
                >
                  {chip.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {activeCategory && (
        <p className="mb-6 max-w-[70ch] text-[15px] leading-relaxed text-ink-secondary">
          {activeCategory.intro}
        </p>
      )}

      {result.items.length === 0 ? (
        <EmptyState
          title={
            activeCategory
              ? `No stories in ${activeCategory.name} yet`
              : "No stories published yet"
          }
          description={
            activeCategory
              ? "This section opens with our first published story here. Nothing has cleared editorial review yet."
              : "Orindle's newsroom is preparing its first pieces. They'll appear here in chronological order once published."
          }
          action={{ href: "/about", label: "How our newsroom works" }}
        />
      ) : (
        <div>
          {result.items.map((article) => (
            <StoryCard key={article.slug} article={article} variant="list" />
          ))}
          <Pagination
            page={result.page}
            hasMore={result.hasMore}
            basePath="/news"
            query={categorySlug ? { category: categorySlug } : undefined}
          />
        </div>
      )}
    </>
  );
}

function NewsFeedSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading news" className="space-y-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex gap-4 border-b border-line py-5">
          <div className="flex-1 space-y-2">
            <div className="skeleton h-3 w-24" />
            <div className="skeleton h-5 w-3/4" />
            <div className="skeleton h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function NewsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="px-4 py-6 md:px-6 md:py-8">
      <header className="mb-6">
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[34px]">
          Latest News
        </h1>
        <p className="mt-2 max-w-[70ch] text-[15px] leading-relaxed text-ink-secondary">
          A chronological feed of everything we publish — distinct from our
          longer-form guides and reviews. Filter by section, or read straight
          through.
        </p>
      </header>

      <Suspense fallback={<NewsFeedSkeleton />}>
        <NewsFeed searchParams={searchParams} />
      </Suspense>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Latest News", path: "/news" },
        ])}
      />
    </div>
  );
}
