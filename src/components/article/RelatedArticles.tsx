import type { Article } from "@/lib/types";
import StoryCard from "@/components/stories/StoryCard";

/** Topic-relevant related stories (hidden entirely when there is nothing real to show). */
export default function RelatedArticles({ articles }: { articles: Article[] }) {
  if (articles.length === 0) return null;

  return (
    <section
      aria-labelledby="related-heading"
      className="mt-12 border-t border-line pt-8"
    >
      <h2
        id="related-heading"
        className="text-[19px] font-bold tracking-tight text-ink md:text-[22px]"
      >
        Related stories
      </h2>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <StoryCard key={article.slug} article={article} />
        ))}
      </div>
    </section>
  );
}
