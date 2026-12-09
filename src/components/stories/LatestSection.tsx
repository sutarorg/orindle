import Link from "next/link";
import type { Article } from "@/lib/types";
import StoryCard from "./StoryCard";
import { EmptyState } from "@/components/ui";

interface LatestSectionProps {
  articles: Article[];
  title?: string;
}

/** Latest Stories grid — one column on mobile, two on wide screens. */
export default function LatestSection({ articles, title = "Latest Stories" }: LatestSectionProps) {
  return (
    <section aria-labelledby="latest-heading" className="mt-12">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2
          id="latest-heading"
          className="text-[21px] font-bold tracking-tight text-ink md:text-[24px]"
        >
          {title}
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
          title="No stories published yet"
          description="Orindle's newsroom is preparing its first pieces. They'll appear here — and in Latest News — once they pass human editorial review."
          action={{ href: "/about", label: "How our newsroom works" }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {articles.map((article) => (
            <StoryCard key={article.slug} article={article} />
          ))}
        </div>
      )}
    </section>
  );
}
