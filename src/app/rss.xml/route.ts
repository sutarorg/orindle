import { SITE } from "@/lib/content";
import { getContentRepository } from "@/lib/repository";
import { bodyToPlainText, escapeXml, truncate } from "@/lib/format";

/**
 * RSS feed of published articles.
 * Stage 1 (no published content): a valid, empty-channel feed — truthful.
 * Stage 4: populated from Supabase published records only.
 */
export async function GET() {
  const repo = getContentRepository();
  const latest = await repo.listLatest({ pageSize: 50 });

  const items = latest.items
    .map(
      (article) => `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${SITE.domain}/articles/${escapeXml(article.slug)}</link>
      <guid isPermaLink="true">${SITE.domain}/articles/${escapeXml(article.slug)}</guid>
      <pubDate>${new Date(article.publishedAt).toUTCString()}</pubDate>
      <description>${escapeXml(truncate(article.dek || bodyToPlainText(article.body), 400))}</description>
      <dc:creator>${escapeXml(SITE.byline)}</dc:creator>
    </item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE.siteName)}</title>
    <link>${SITE.domain}</link>
    <description>${escapeXml("Technology, AI and business developments shaping how people work, earn, build and innovate.")}</description>
    <language>en</language>
    <atom:link href="${SITE.domain}/rss.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
    },
  });
}
