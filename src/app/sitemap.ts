import type { MetadataRoute } from "next";
import { CATEGORIES, SITE, TOPICS } from "@/lib/content";

/**
 * Sitemap of canonical public routes only.
 * Articles are added here by Stage 4 from published records (never drafts).
 * Search/filter URLs are intentionally excluded.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: Array<{
    path: string;
    priority: number;
    changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
  }> = [
    { path: "/", priority: 1, changeFrequency: "daily" },
    { path: "/news", priority: 0.9, changeFrequency: "daily" },
    { path: "/about", priority: 0.6, changeFrequency: "monthly" },
    { path: "/advertise", priority: 0.7, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.5, changeFrequency: "monthly" },
    { path: "/editorial-policy", priority: 0.4, changeFrequency: "yearly" },
    { path: "/fact-checking", priority: 0.4, changeFrequency: "yearly" },
    { path: "/corrections", priority: 0.4, changeFrequency: "monthly" },
    { path: "/privacy", priority: 0.4, changeFrequency: "yearly" },
    { path: "/terms", priority: 0.4, changeFrequency: "yearly" },
    { path: "/cookies", priority: 0.4, changeFrequency: "yearly" },
    { path: "/advertising-disclosure", priority: 0.4, changeFrequency: "yearly" },
    ...CATEGORIES.map((c) => ({
      path: `/category/${c.slug}`,
      priority: 0.8,
      changeFrequency: "daily" as const,
    })),
    ...TOPICS.map((t) => ({
      path: `/topics/${t.slug}`,
      priority: 0.7,
      changeFrequency: "weekly" as const,
    })),
  ];

  return staticRoutes.map((route) => ({
    url: `${SITE.domain}${route.path}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
