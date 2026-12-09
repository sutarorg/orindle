import Image from "next/image";
import Link from "next/link";
import type { Article, ArticleBlock } from "@/lib/types";
import { getCategory } from "@/lib/content";
import { formatDate, formatShortDate, isoDate } from "@/lib/format";
import { Breadcrumbs, CategoryLabel } from "@/components/ui";
import ShareActions from "./ShareActions";
import RelatedArticles from "./RelatedArticles";
import { InlineAdOpportunity } from "@/components/ads/AdSlotShell";

interface ArticleViewProps {
  article: Article;
  related: Article[];
}

function BlockRenderer({ block, adIndex }: { block: ArticleBlock; adIndex: number }) {
  switch (block.type) {
    case "paragraph":
      return <p>{block.text}</p>;
    case "heading":
      return block.level === 2 ? <h2>{block.text}</h2> : <h3>{block.text}</h3>;
    case "list":
      return block.ordered ? (
        <ol>
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ol>
      ) : (
        <ul>
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );
    case "quote":
      return (
        <blockquote>
          {block.text}
          <cite>{block.attribution}</cite>
        </blockquote>
      );
    case "table":
      return (
        <div className="overflow-x-auto">
          <table>
            {block.caption && <caption className="mb-2 text-left text-sm text-ink-secondary">{block.caption}</caption>}
            <thead>
              <tr>
                {block.headers.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "image":
      return (
        <figure>
          <div className="relative aspect-video w-full overflow-hidden rounded-card bg-page">
            <Image
              src={block.src}
              alt={block.alt}
              fill
              sizes="(max-width: 768px) 100vw, 720px"
              className="object-cover"
            />
          </div>
          {(block.caption || block.credit) && (
            <figcaption>
              {block.caption}
              {block.credit ? ` — ${block.credit}` : ""}
            </figcaption>
          )}
        </figure>
      );
    case "code":
      return (
        <pre>
          <code>{block.code}</code>
        </pre>
      );
    case "adOpportunity":
      return <InlineAdOpportunity id={block.id} index={adIndex} />;
    default:
      return null;
  }
}

/** Full article reading template (used for real articles and QA fixtures). */
export default function ArticleView({ article, related }: ArticleViewProps) {
  const category = getCategory(article.categorySlug);

  return (
    <article className="py-6 md:py-8">
      <div className="mx-auto w-full max-w-[760px] lg:mx-0 lg:max-w-none">
        <Breadcrumbs
          items={[
            { name: "Home", href: "/" },
            ...(category
              ? [{ name: category.name, href: `/category/${category.slug}` }]
              : []),
            { name: article.title, href: `/articles/${article.slug}` },
          ]}
        />

        <header>
          {category && <CategoryLabel slug={category.slug} name={category.name} />}
          <h1 className="mt-3 text-[28px] font-bold leading-[1.14] tracking-tight text-ink sm:text-[32px] md:text-[40px]">
            {article.title}
          </h1>
          <p className="mt-3 text-[16px] leading-relaxed text-ink-secondary md:text-[17px]">
            {article.dek}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-line py-3 text-[13px] text-ink-muted">
            <span className="font-semibold text-ink">Orindle Editorial Team</span>
            <time dateTime={isoDate(article.publishedAt)}>
              Published {formatDate(article.publishedAt)}
            </time>
            {article.updatedAt && (
              <time dateTime={isoDate(article.updatedAt)}>
                Updated {formatDate(article.updatedAt)}
              </time>
            )}
            <span>{article.readingTimeMinutes} min read</span>
          </div>

          <div className="mt-4">
            <ShareActions title={article.title} path={`/articles/${article.slug}`} />
          </div>
        </header>

        {article.heroImage && (
          <figure className="mt-6">
            <div className="relative aspect-video w-full overflow-hidden rounded-card bg-page">
              <Image
                src={article.heroImage.src}
                alt={article.heroImage.alt}
                fill
                sizes="(max-width: 768px) 100vw, 760px"
                className="object-cover"
                priority
              />
            </div>
            {(article.heroImage.caption || article.heroImage.credit) && (
              <figcaption className="mt-2 text-[13px] leading-relaxed text-ink-muted">
                {article.heroImage.caption}
                {article.heroImage.credit ? ` — ${article.heroImage.credit}` : ""}
              </figcaption>
            )}
          </figure>
        )}

        <div className="article-body mt-8 max-w-[720px]">
          {article.body.map((block, i) => (
            <BlockRenderer
              key={i}
              block={block}
              adIndex={article.body
                .slice(0, i + 1)
                .filter((b) => b.type === "adOpportunity").length}
            />
          ))}
        </div>

        {article.sources && article.sources.length > 0 && (
          <section
            aria-labelledby="sources-heading"
            className="mt-10 max-w-[720px] rounded-card border border-line bg-page/60 p-5"
          >
            <h2
              id="sources-heading"
              className="text-[15px] font-bold uppercase tracking-[0.06em] text-ink"
            >
              Sources &amp; methodology
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {article.sources.map((source) => (
                <li key={source.url} className="leading-relaxed text-ink-secondary">
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-accent hover:underline underline-offset-2"
                  >
                    {source.title}
                  </a>
                  {source.publisher ? ` — ${source.publisher}` : ""}
                  {source.accessedAt ? ` (accessed ${formatShortDate(source.accessedAt)})` : ""}
                </li>
              ))}
            </ul>
          </section>
        )}

        {article.tags.length > 0 && (
          <section aria-label="Tags" className="mt-8 max-w-[720px]">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.06em] text-ink-muted">
              Tagged
            </h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <li key={tag}>
                  <Link
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    className="inline-flex min-h-9 items-center rounded-[4px] border border-line bg-surface px-3 text-[13px] font-medium text-ink-secondary hover:border-accent hover:text-accent"
                  >
                    {tag}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="mt-10 max-w-[720px] border-t border-line pt-5 text-sm text-ink-secondary">
          Written and reviewed by{" "}
          <span className="font-semibold text-ink">Orindle Editorial Team</span>. See
          something wrong?{" "}
          <Link href="/corrections" className="font-semibold text-accent hover:underline">
            Report a correction
          </Link>
          .
        </p>
      </div>

      <RelatedArticles articles={related} />

      {/* Internal editorial sidebar moves below content on smaller screens; on wide
          central panels the page places it to the right of this column. */}
    </article>
  );
}
