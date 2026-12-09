import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContentRepository } from "@/lib/repository";
import { articleJsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { getCategory } from "@/lib/content";
import JsonLd from "@/components/JsonLd";
import ArticleView from "@/components/article/ArticleView";
import EditorialSidebar from "@/components/stories/EditorialSidebar";

interface Props {
  params: Promise<{ slug: string }>;
}

// Request-time rendering: notFound() must produce a real HTTP 404, not
// not-found content streamed inside a 200 prerendered shell (soft-404).
export const prerender = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const repo = getContentRepository();
  const article = await repo.getBySlug(slug);
  if (!article) {
    return pageMetadata({
      title: "Story not found",
      description: "This story doesn't exist or hasn't been published.",
      path: `/articles/${slug}`,
      noIndex: true,
    });
  }
  return pageMetadata({
    title: article.title,
    description: article.dek,
    path: `/articles/${article.slug}`,
    ogType: "article",
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
  });
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const repo = getContentRepository();
  const article = await repo.getBySlug(slug);

  if (!article || article.status !== "published") {
    notFound();
  }

  const [related, sidebarArticles] = await Promise.all([
    repo.related(article, 3),
    repo.listLatest({ pageSize: 6 }),
  ]);
  const category = getCategory(article.categorySlug);

  return (
    <>
      <div className="lg:flex lg:gap-6 lg:px-6">
        <div className="min-w-0 flex-1">
          <ArticleView article={article} related={related} />
        </div>
        <div className="hidden lg:block lg:w-[280px] lg:shrink-0 lg:py-8">
          <EditorialSidebar articles={sidebarArticles.items} />
        </div>
      </div>

      <JsonLd
        data={articleJsonLd(article)}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          ...(category
            ? [{ name: category.name, path: `/category/${category.slug}` }]
            : []),
          { name: article.title, path: `/articles/${article.slug}` },
        ])}
      />
    </>
  );
}
