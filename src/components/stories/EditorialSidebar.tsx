import Link from "next/link";
import type { Article } from "@/lib/types";
import StoryCard from "./StoryCard";

interface EditorialSidebarProps {
  articles: Article[];
}

/**
 * Internal editorial sidebar (inside the central panel only).
 * Follow panel offers real destinations (RSS + news feed) — no newsletter form
 * until a real subscription service exists; popular rankings only when data exists.
 */
export default function EditorialSidebar({ articles }: EditorialSidebarProps) {
  const popular = articles.slice(0, 5);
  const latest = articles.slice(0, 6);

  return (
    <aside
      aria-label="Editorial sidebar"
      className="flex flex-col gap-6 lg:w-[280px] lg:shrink-0"
    >
      {/* Follow */}
      <section className="rounded-card border border-line bg-surface p-5">
        <h2 className="text-[13px] font-bold uppercase tracking-[0.07em] text-ink">
          Follow Orindle
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          Get every published story through our RSS feed, or browse the chronological
          news feed directly.
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <Link
            href="/rss.xml"
            className="inline-flex min-h-11 items-center justify-center rounded-[5px] bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-strong"
          >
            Subscribe via RSS
          </Link>
          <Link
            href="/news"
            className="inline-flex min-h-11 items-center justify-center rounded-[5px] border border-line bg-surface px-4 text-sm font-semibold text-ink hover:bg-page"
          >
            Browse Latest News
          </Link>
        </div>
      </section>

      {/* Popular */}
      <section className="rounded-card border border-line bg-surface p-5">
        <h2 className="text-[13px] font-bold uppercase tracking-[0.07em] text-ink">
          Popular Stories
        </h2>
        {popular.length === 0 ? (
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            Ranking begins once we have real readership data to rank with — we
            won&apos;t invent popularity.
          </p>
        ) : (
          <div className="mt-2">
            {popular.map((article, i) => (
              <StoryCard
                key={article.slug}
                article={article}
                variant="compact"
                rank={i + 1}
              />
            ))}
          </div>
        )}
      </section>

      {/* Latest */}
      <section className="rounded-card border border-line bg-surface p-5">
        <h2 className="text-[13px] font-bold uppercase tracking-[0.07em] text-ink">
          Latest Stories
        </h2>
        {latest.length === 0 ? (
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            The feed opens with our first published story.{" "}
            <Link href="/news" className="font-semibold text-accent hover:underline">
              Check Latest News
            </Link>
            .
          </p>
        ) : (
          <div className="mt-2">
            {latest.map((article) => (
              <StoryCard key={article.slug} article={article} variant="compact" />
            ))}
          </div>
        )}
      </section>
    </aside>
  );
}
