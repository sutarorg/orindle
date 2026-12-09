import type { MetadataRoute } from "next";
import { SITE } from "@/lib/content";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/login", "/signup", "/forgot-password"],
      },
    ],
    sitemap: `${SITE.domain}/sitemap.xml`,
  };
}
