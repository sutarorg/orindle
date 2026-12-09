import Image from "next/image";
import Link from "next/link";
import type { Article } from "@/lib/types";
import { getCategory } from "@/lib/content";
import { formatShortDate } from "@/lib/format";

interface StoryCardProps {
  article: Article;
  variant?: "grid" | "list" | "compact";
  priority?: boolean;
  rank?: number;
}

/**
 * Standard editorial card. When an article has no hero image (all Stage-4-less
 * fixtures and any real article without media), a typographic cover is rendered —
 * never a fake photograph.
 */
export default function StoryCard({
  article,
  variant = "grid",
  priority = false,
  rank,
}: StoryCardProps) {
  const category = getCategory(article.categorySlug);
  const href = `/articles/${article.slug}`;

  if (variant === "list") {
    return (
      <article className="flex gap-4 border-b border-line py-5 last:border-b-0">
        {rank !== undefined && (
          <span
            aria-hidden="true"
            className="w-6 shrink-0 pt-1 text-[15px] font-bold text-ink-muted"
          >
            {rank}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            {category && (
              <Link
                href={`/category/${category.slug}`}
                className="text-[11px] font-semibold uppercase tracking-[0.05em] text-accent hover:underline underline-offset-2"
              >
                {category.name}
              </Link>
            )}
          </div>
          <h3 className="text-[16px] font-semibold leading-snug text-ink">
            <Link href={href} className="hover:text-accent hover:underline underline-offset-2">
              {article.title}
            </Link>
          </h3>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
            {article.dek}
          </p>
          <p className="mt-2 text-[12px] text-ink-muted">
            {formatShortDate(article.publishedAt)} · {article.readingTimeMinutes} min read
          </p>
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="flex gap-3 border-b border-line py-3.5 last:border-b-0">
        {rank !== undefined && (
          <span
            aria-hidden="true"
            className="w-5 shrink-0 pt-0.5 text-[14px] font-bold text-ink-muted"
          >
            {rank}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="text-[14px] font-semibold leading-snug text-ink">
            <Link href={href} className="hover:text-accent hover:underline underline-offset-2">
              {article.title}
            </Link>
          </h3>
          <p className="mt-1 text-[12px] text-ink-muted">
            {formatShortDate(article.publishedAt)}
          </p>
        </div>
      </article>
    );
  }

  /* grid (default) */
  return (
    <article className="group flex flex-col overflow-hidden rounded-card border border-line bg-surface transition-shadow hover:shadow-[0_1px_3px_rgba(0,0,0,0.07)]">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block">
        <div className="relative aspect-video w-full overflow-hidden bg-page">
          {article.heroImage ? (
            <Image
              src={article.heroImage.src}
              alt={article.heroImage.alt}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover"
              priority={priority}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-page px-4 text-center">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                {category?.name ?? "Orindle News"}
              </span>
              <span className="text-[13px] font-medium text-ink-secondary">
                Orindle Editorial Team
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center gap-2">
          {category && (
            <Link
              href={`/category/${category.slug}`}
              className="text-[11px] font-semibold uppercase tracking-[0.05em] text-accent hover:underline underline-offset-2"
            >
              {category.name}
            </Link>
          )}
          {rank !== undefined && (
            <span className="rounded-[3px] bg-page px-1.5 py-0.5 text-[10px] font-bold text-ink-secondary">
              #{rank}
            </span>
          )}
        </div>
        <h3 className="text-[16px] font-semibold leading-snug text-ink md:text-[17px]">
          <Link href={href} className="hover:text-accent hover:underline underline-offset-2">
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-ink-secondary">
          {article.dek}
        </p>
        <p className="mt-3 text-[12px] text-ink-muted">
          {formatShortDate(article.publishedAt)} · {article.readingTimeMinutes} min read
        </p>
      </div>
    </article>
  );
}
