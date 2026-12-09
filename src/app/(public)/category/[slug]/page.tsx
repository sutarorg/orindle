import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CATEGORIES, TOPICS } from "@/lib/content";
import { getContentRepository } from "@/lib/repository";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import StoryCard from "@/components/stories/StoryCard";
import { Breadcrumbs, EmptyState, Pagination } from "@/components/ui";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

// Request-time rendering → genuine 404 status for unknown slugs (no soft-404).
export const prerender = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) return pageMetadata({ title: "Section not found", description: "", path: `/category/${slug}`, noIndex: true });
  return pageMetadata({
    title: category.name,
    description: category.description,
    path: `/category/${category.slug}`,
  });
}

function parsePage(raw?: string): number {
  const n = Number.parseInt(raw ?? "1", 10);
  return Number.isFinite(n) && n >= 1 ? n : 1;
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page: pageRaw } = await searchParams;
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) notFound();

  const repo = getContentRepository();
  const page = parsePage(pageRaw);
  const result = await repo.listLatest({ page, pageSize: 12, categorySlug: slug });
  const featured = result.items[0] ?? null;
  const grid = featured ? result.items.slice(1) : result.items;

  const relatedTopics = TOPICS.filter((t) =>
    t.relatedCategorySlugs.includes(slug),
  );

  return (
    <div className="px-4 py-6 md:px-6 md:py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: category.name, href: `/category/${category.slug}` },
        ]}
      />

      <header className="mb-8 border-b border-line pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
          Section
        </p>
        <h1 className="mt-1.5 text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[36px]">
          {category.name}
        </h1>
        <p className="mt-3 max-w-[70ch] text-[15px] leading-relaxed text-ink-secondary md:text-[16px]">
          {category.intro}
        </p>
      </header>

      {result.items.length === 0 ? (
        <EmptyState
          title={`No stories in ${category.name} yet`}
          description="Nothing has cleared editorial review for this section. When our first story publishes here, it will appear below with full metadata and related reading."
          action={{ href: "/about", label: "Our editorial process" }}
        />
      ) : (
        <>
          {featured && (
            <section aria-label="Featured story" className="mb-8">
              <StoryCard article={featured} />
            </section>
          )}
          {grid.length > 0 && (
            <section aria-label="All stories in this section">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {grid.map((article) => (
                  <StoryCard key={article.slug} article={article} />
                ))}
              </div>
              <Pagination page={result.page} hasMore={result.hasMore} basePath={`/category/${slug}`} />
            </section>
          )}
        </>
      )}

      {relatedTopics.length > 0 && (
        <nav aria-label="Related topics" className="mt-12 border-t border-line pt-6">
          <h2 className="text-[13px] font-bold uppercase tracking-[0.07em] text-ink-muted">
            Related topic hubs
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {relatedTopics.map((topic) => (
              <li key={topic.slug}>
                <Link
                  href={`/topics/${topic.slug}`}
                  className="inline-flex min-h-11 items-center rounded-[5px] border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
                >
                  {topic.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: category.name, path: `/category/${category.slug}` },
        ])}
      />
    </div>
  );
}
