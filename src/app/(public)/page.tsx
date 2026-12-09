import type { Metadata } from "next";
import { SITE, SITE_TAGLINE } from "@/lib/content";
import { getContentRepository } from "@/lib/repository";
import { breadcrumbJsonLd, websiteJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import FeaturedHero from "@/components/stories/FeaturedHero";
import TrendingSection from "@/components/stories/TrendingSection";
import LatestSection from "@/components/stories/LatestSection";
import EditorialSidebar from "@/components/stories/EditorialSidebar";

export const metadata: Metadata = {
  title: {
    absolute: "Orindle News — AI, technology and business developments",
  },
  description: SITE_TAGLINE,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Orindle News",
    description: SITE_TAGLINE,
    url: `${SITE.domain}/`,
    siteName: SITE.siteName,
    type: "website",
  },
};

export default async function HomePage() {
  const repo = getContentRepository();
  const [latest, trending] = await Promise.all([
    repo.listLatest({ pageSize: 6 }),
    repo.listTrending(4),
  ]);

  const lead = latest.items[0] ?? null;
  const secondaries = latest.items.slice(1, 3);
  const latestGrid = lead ? latest.items.slice(1, 7) : [];

  return (
    <>
      <h1 className="sr-only">
        Orindle News — AI, technology and business developments
      </h1>

      <div className="px-4 py-6 md:px-6 md:py-8">
        <FeaturedHero lead={lead} secondaries={secondaries} />

        <div className="mt-4 lg:flex lg:gap-8">
          <div className="min-w-0 flex-1">
            <TrendingSection articles={trending} />
            <LatestSection articles={latestGrid} />
          </div>
          <div className="mt-12 lg:mt-0 lg:pt-12 lg:pr-6">
            <EditorialSidebar articles={latest.items} />
          </div>
        </div>
      </div>

      <JsonLd
        data={{
          ...websiteJsonLd(),
          mainEntity: breadcrumbJsonLd([{ name: "Home", path: "/" }]),
        }}
      />
    </>
  );
}
