import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getContentRepository } from "@/lib/repository";
import { formatShortDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import SearchForm from "@/components/forms/SearchForm";
import { EmptyState } from "@/components/ui";

export const metadata: Metadata = pageMetadata({
  title: "Search",
  description: "Search published stories on Orindle News.",
  path: "/search",
  noIndex: true, // arbitrary query URLs are never indexed
});

type SearchParams = Promise<{ q?: string; type?: string }>;

const FILTERS = [
  { value: "all", label: "All" },
  { value: "news", label: "News" },
  { value: "guides", label: "Guides" },
  { value: "reviews", label: "Reviews" },
] as const;

function FilterNav({ query, type }: { query: string; type: string }) {
  return (
    <nav aria-label="Filter results by type" className="mb-5">
      <div className="chip-row" role="list">
        {FILTERS.map((f) => {
          const active = f.value === type;
          return (
            <Link
              key={f.value}
              role="listitem"
              href={`/search?q=${encodeURIComponent(query)}${f.value === "all" ? "" : `&type=${f.value}`}`}
              aria-current={active ? "true" : undefined}
              className={`inline-flex min-h-10 shrink-0 items-center rounded-[5px] border px-3.5 text-[13px] font-semibold transition-colors ${
                active
                  ? "border-accent bg-accent text-white"
                  : "border-line bg-surface text-ink-secondary hover:border-accent hover:text-accent"
              }`}
            >
              {f.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

async function SearchResults({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 200);
  const type = (params.type ?? "all") as "all" | "news" | "guides" | "reviews";

  if (!query) {
    return (
      <EmptyState
        title="Enter a word or phrase to search"
        description="Search looks through published story titles, standfirsts and body text. Try a product name, topic or question."
      />
    );
  }

  const repo = getContentRepository();
  const results = await repo.search(query, { type });

  if (results.items.length === 0) {
    return (
      <>
        <FilterNav query={query} type={type} />
        <EmptyState
          title={`No results for “${query}”`}
          description={
            repo.mode === "empty"
              ? "No stories are published yet, so there is nothing to match. Our archive opens with the first published story."
              : "Nothing matched that query in the published archive. Try fewer or different words."
          }
          action={{ href: "/news", label: "Browse Latest News" }}
        />
      </>
    );
  }

  return (
    <>
      <FilterNav query={query} type={type} />
      <p className="mb-4 text-sm text-ink-secondary" role="status">
        {results.total} result{results.total === 1 ? "" : "s"} for “{query}”
      </p>
      <div>
        {results.items.map((result) => (
          <article key={result.slug} className="border-b border-line py-5 last:border-b-0">
            <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.05em]">
              <Link
                href={`/category/${result.categorySlug}`}
                className="text-accent hover:underline underline-offset-2"
              >
                {result.categorySlug.replace(/-/g, " ")}
              </Link>
              <span className="text-ink-muted">
                {result.contentType === "news"
                  ? "News"
                  : result.contentType === "guide"
                    ? "Guide"
                    : "Review"}
              </span>
            </div>
            <h2 className="text-[17px] font-semibold leading-snug text-ink">
              <Link
                href={`/articles/${result.slug}`}
                className="hover:text-accent hover:underline underline-offset-2"
              >
                {result.title}
              </Link>
            </h2>
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
              {result.excerpt}
            </p>
            <p className="mt-2 text-[12px] text-ink-muted">
              {formatShortDate(result.publishedAt)} · {result.readingTimeMinutes} min read
            </p>
          </article>
        ))}
      </div>
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Searching" className="space-y-5">
      {[0, 1, 2].map((i) => (
        <div key={i} className="space-y-2 border-b border-line py-5">
          <div className="skeleton h-3 w-28" />
          <div className="skeleton h-5 w-2/3" />
          <div className="skeleton h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}

/** Keeps the search input's initial value in sync with ?q= inside Suspense. */
async function SearchFormBridge({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 200);
  return <SearchForm key={query} initialQuery={query} />;
}

export default function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="px-4 py-6 md:px-6 md:py-8">
      <header className="mb-6">
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[34px]">
          Search
        </h1>
        <p className="mt-2 max-w-[70ch] text-[15px] leading-relaxed text-ink-secondary">
          Look through everything Orindle has published.
        </p>
      </header>

      <div className="max-w-[640px]">
        <Suspense fallback={<div className="skeleton h-[76px] w-full" />}>
          <SearchFormBridge searchParams={searchParams} />
        </Suspense>
      </div>

      <div className="mt-8">
        <Suspense fallback={<ResultsSkeleton />}>
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
