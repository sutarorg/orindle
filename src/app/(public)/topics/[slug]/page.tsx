import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { TOPICS } from "@/lib/content";
import type { Article } from "@/lib/types";
import { getContentRepository } from "@/lib/repository";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import StoryCard from "@/components/stories/StoryCard";
import { Breadcrumbs, EmptyState } from "@/components/ui";

interface Props {
  params: Promise<{ slug: string }>;
}

/** Module-scope section renderer (never created during render). */
function SectionList({
  label,
  items,
  emptyNote,
}: {
  label: string;
  items: Article[];
  emptyNote: string;
}) {
  if (items.length === 0) {
    return (
      <section aria-label={label} className="rounded-card border border-line bg-page/60 p-5">
        <h3 className="text-[13px] font-bold uppercase tracking-[0.07em] text-ink">
          {label}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{emptyNote}</p>
      </section>
    );
  }
  return (
    <section aria-label={label}>
      <h3 className="text-[15px] font-bold uppercase tracking-[0.06em] text-ink">
        {label}
      </h3>
      <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((a) => (
          <StoryCard key={a.slug} article={a} />
        ))}
      </div>
    </section>
  );
}

// Request-time rendering → genuine 404 status for unknown slugs (no soft-404).
export const prerender = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const topic = TOPICS.find((t) => t.slug === slug);
  if (!topic)
    return pageMetadata({
      title: "Topic not found",
      description: "",
      path: `/topics/${slug}`,
      noIndex: true,
    });
  return pageMetadata({
    title: `${topic.name} — Topic hub`,
    description: topic.intro,
    path: `/topics/${topic.slug}`,
  });
}

export default async function TopicPage({ params }: Props) {
  const { slug } = await params;
  const topic = TOPICS.find((t) => t.slug === slug);
  if (!topic) notFound();

  const repo = getContentRepository();
  const all = await repo.listLatest({ pageSize: 48 });
  const inTopic = all.items.filter((a) => a.topicSlugs.includes(slug));

  const guides = inTopic.filter(
    (a) => a.slug.includes("guide") || a.slug.includes("how-"),
  );
  const reviews = inTopic.filter((a) => a.slug.includes("review"));
  const news = inTopic.filter(
    (a) => !a.slug.includes("guide") && !a.slug.includes("how-") && !a.slug.includes("review"),
  );

  const relatedTopics = TOPICS.filter(
    (t) =>
      t.slug !== topic.slug &&
      t.relatedCategorySlugs.some((c) => topic.relatedCategorySlugs.includes(c)),
  );

  return (
    <div className="px-4 py-6 md:px-6 md:py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Topics", href: "/news" },
          { name: topic.name, href: `/topics/${topic.slug}` },
        ]}
      />

      <header className="mb-8 border-b border-line pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
          Topic hub
        </p>
        <h1 className="mt-1.5 text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[36px]">
          {topic.name}
        </h1>
        <p className="mt-3 max-w-[70ch] text-[15px] leading-relaxed text-ink-secondary md:text-[16px]">
          {topic.intro}
        </p>
      </header>

      {/* Pillar resource */}
      <section aria-label="Pillar guide" className="mb-10">
        <EmptyState
          title="Pillar guide in preparation"
          description={`Our definitive ${topic.name} guide is being researched and fact-checked. When it publishes, it anchors this hub and links every supporting story below.`}
          action={{ href: "/editorial-policy", label: "How we research" }}
        />
      </section>

      <div className="space-y-10">
        <SectionList
          label="Guides"
          items={guides}
          emptyNote="Long-form how-tos and guides for this topic will be listed here once published."
        />
        <SectionList
          label="News"
          items={news}
          emptyNote="Chronological news items related to this topic will appear here once published."
        />
        <SectionList
          label="Reviews"
          items={reviews}
          emptyNote="Hands-on reviews connected to this topic will appear here once published."
        />
      </div>

      {relatedTopics.length > 0 && (
        <nav aria-label="Related topics" className="mt-12 border-t border-line pt-6">
          <h2 className="text-[13px] font-bold uppercase tracking-[0.07em] text-ink-muted">
            Related topics
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {relatedTopics.map((t) => (
              <li key={t.slug}>
                <Link
                  href={`/topics/${t.slug}`}
                  className="inline-flex min-h-11 items-center rounded-[5px] border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
                >
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Topics", path: "/news" },
          { name: topic.name, path: `/topics/${topic.slug}` },
        ])}
      />
    </div>
  );
}
