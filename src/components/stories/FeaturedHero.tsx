import Image from "next/image";
import Link from "next/link";
import type { Article } from "@/lib/types";
import { CATEGORIES, getCategory } from "@/lib/content";
import { formatShortDate } from "@/lib/format";

interface FeaturedHeroProps {
  lead: Article | null;
  secondaries: Article[];
}

/**
 * Homepage hero.
 * - With published content: one dominant lead card + stacked secondary cards.
 * - Without content (Stage 1 default): a designed empty state using original
 *   abstract brand artwork — never synthetic article cards.
 */
export default function FeaturedHero({ lead, secondaries }: FeaturedHeroProps) {
  if (!lead) {
    return (
      <section aria-labelledby="hero-heading" className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
        <div className="overflow-hidden rounded-card border border-line bg-surface">
          <div className="relative aspect-[16/9] w-full bg-page">
            <Image
              src="/art/editorial-abstract.jpg"
              alt="Abstract illustration of pale editorial columns linked by thin blue lines"
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
              priority
            />
          </div>
          <div className="p-5 sm:p-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
              The newsroom
            </p>
            <h2
              id="hero-heading"
              className="mt-2 text-[26px] font-bold leading-[1.15] tracking-tight text-ink sm:text-[32px] md:text-[36px]"
            >
              Orindle&apos;s first stories are being prepared
            </h2>
            <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed text-ink-secondary">
              We publish carefully researched, human-reviewed reporting on AI,
              technology and business. Stories will appear here once they clear
              editorial review — no placeholders, no filler.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex min-h-11 items-center rounded-[5px] bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-strong"
              >
                How our newsroom works
              </Link>
              <Link
                href="/news"
                className="inline-flex min-h-11 items-center rounded-[5px] border border-line bg-surface px-5 text-sm font-semibold text-ink hover:bg-page"
              >
                Latest news
              </Link>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-card border border-line bg-surface p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
              Explore sections
            </p>
            <ul className="mt-3 divide-y divide-line">
              {CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/category/${c.slug}`}
                    className="flex min-h-11 items-center justify-between py-2.5 text-sm font-medium text-ink hover:text-accent"
                  >
                    {c.name}
                    <span aria-hidden="true" className="text-ink-muted">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-card border border-line bg-page/60 p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
              Advertising
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Partner placements run in clearly labeled slots — never inside our
              editorial voice.
            </p>
            <Link
              href="/advertise"
              className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent hover:underline underline-offset-2"
            >
              Advertise with Orindle →
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const leadCategory = getCategory(lead.categorySlug);

  return (
    <section aria-label="Featured stories" className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
      {/* Lead */}
      <article className="group relative overflow-hidden rounded-card border border-line bg-ink">
        <Link href={`/articles/${lead.slug}`} className="block">
          <div className="relative aspect-[16/9] w-full bg-page lg:aspect-auto lg:h-full lg:min-h-[420px]">
            {lead.heroImage ? (
              <Image
                src={lead.heroImage.src}
                alt={lead.heroImage.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
                priority
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-page">
                <span className="text-sm font-semibold uppercase tracking-[0.08em] text-ink-muted">
                  {leadCategory?.name ?? "Orindle News"}
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
              {leadCategory && (
                <span className="inline-block rounded-[3px] bg-accent px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-white">
                  {leadCategory.name}
                </span>
              )}
              <h2 className="mt-3 text-[22px] font-bold leading-[1.2] tracking-tight text-white sm:text-[26px] md:text-[30px]">
                {lead.title}
              </h2>
              <p className="mt-2 line-clamp-2 max-w-[60ch] text-sm leading-relaxed text-white/85">
                {lead.dek}
              </p>
              <p className="mt-3 text-[12px] font-medium text-white/75">
                Orindle Editorial Team · {formatShortDate(lead.publishedAt)} ·{" "}
                {lead.readingTimeMinutes} min read
              </p>
            </div>
          </div>
        </Link>
      </article>

      {/* Secondary stack */}
      <div className="flex flex-col gap-4">
        {secondaries.slice(0, 2).map((article) => {
          const cat = getCategory(article.categorySlug);
          return (
            <article
              key={article.slug}
              className="flex flex-1 flex-col overflow-hidden rounded-card border border-line bg-surface"
            >
              <Link href={`/articles/${article.slug}`} className="block">
                <div className="relative aspect-video w-full bg-page">
                  {article.heroImage ? (
                    <Image
                      src={article.heroImage.src}
                      alt={article.heroImage.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                        {cat?.name ?? "Orindle News"}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  {cat && (
                    <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-accent">
                      {cat.name}
                    </span>
                  )}
                  <h3 className="mt-1.5 text-[16px] font-semibold leading-snug text-ink">
                    {article.title}
                  </h3>
                  <p className="mt-2 text-[12px] text-ink-muted">
                    {formatShortDate(article.publishedAt)}
                  </p>
                </div>
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
