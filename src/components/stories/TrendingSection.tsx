import Link from "next/link";
import type { Article } from "@/lib/types";
import StoryCard from "./StoryCard";
import { EmptyState } from "@/components/ui";

interface TrendingSectionProps {
  articles: Article[];
}

/**
 * "Trending Now" — rankings only appear when real audience signals exist
 * (Stage 4 analytics). Until then the section states that plainly instead of
 * pretending a static list is trending.
 */
export default function TrendingSection({ articles }: TrendingSectionProps) {
  return (
    <section aria-labelledby="trending-heading" className="mt-12">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2
          id="trending-heading"
          className="text-[21px] font-bold tracking-tight text-ink md:text-[24px]"
        >
          Trending Now
        </h2>
        <Link
          href="/news"
          className="text-sm font-semibold text-accent hover:underline underline-offset-2"
        >
          View all →
        </Link>
      </div>

      {articles.length === 0 ? (
        <EmptyState
          title="Trending rankings start with real reader signals"
          description="Once Orindle publishes and measures actual readership, the stories gaining momentum will appear here. We won't label arbitrary posts as trending."
          action={{ href: "/about", label: "Our editorial approach" }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {articles.map((article, i) => (
            <StoryCard key={article.slug} article={article} rank={i + 1} />
          ))}
        </div>
      )}
    </section>
  );
}
