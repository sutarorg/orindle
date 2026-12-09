import type { Metadata } from "next";
import { SITE, SITE_TAGLINE } from "./content";
import type { Article } from "./types";

const BASE = SITE.domain;

/** Consistent per-route metadata with canonical + Open Graph defaults. */
export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  ogType?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  noIndex?: boolean;
}): Metadata {
  const url = `${BASE}${opts.path}`;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url },
    robots: opts.noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: opts.title,
      description: opts.description,
      url,
      siteName: SITE.siteName,
      locale: "en_US",
      type: opts.ogType ?? "website",
      ...(opts.ogType === "article" && opts.publishedTime
        ? {
            publishedTime: opts.publishedTime,
            modifiedTime: opts.modifiedTime ?? opts.publishedTime,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description: opts.description,
    },
  };
}

/* ---------- JSON-LD builders (typed, no fabricated fields) ---------- */

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.siteName,
    url: BASE,
    description: SITE_TAGLINE,
    inLanguage: "en",
    publisher: { "@id": `${BASE}/#organization` },
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    "@id": `${BASE}/#organization`,
    name: SITE.siteName,
    url: BASE,
    logo: {
      "@type": "ImageObject",
      url: `${BASE}/icon.svg`,
    },
    foundingDate: "2026",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: SITE.contactEmailPublic,
      availableLanguage: "en",
    },
  };
}

export function breadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${BASE}${item.path}`,
    })),
  };
}

/** Only ever called with a real (or test-fixture) published article record. */
export function articleJsonLd(article: Article) {
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.dek,
    url: `${BASE}/articles/${article.slug}`,
    datePublished: article.publishedAt,
    ...(article.updatedAt ? { dateModified: article.updatedAt } : {}),
    inLanguage: "en",
    author: { "@type": "Organization", name: SITE.byline, url: BASE },
    publisher: { "@id": `${BASE}/#organization` },
    mainEntityOfPage: `${BASE}/articles/${article.slug}`,
    ...(article.heroImage
      ? {
          image: [
            `${BASE}${article.heroImage.src}`,
          ],
        }
      : {}),
  };
}

/** Serialize JSON-LD safely (no raw "</" sequences) for server-rendered <script> tags. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
