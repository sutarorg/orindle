import { describe, expect, it } from "vitest";
import {
  articleJsonLd,
  breadcrumbJsonLd,
  organizationJsonLd,
  pageMetadata,
  serializeJsonLd,
  websiteJsonLd,
} from "@/lib/seo";
import { FIXTURE_ARTICLES } from "@/lib/fixtures";

describe("pageMetadata", () => {
  it("sets canonical, Open Graph and Twitter fields", () => {
    const m = pageMetadata({
      title: "Latest News",
      description: "Chronological feed.",
      path: "/news",
    });
    expect(m.alternates?.canonical).toBe("https://orindle.com/news");
    expect(m.openGraph?.url).toBe("https://orindle.com/news");
    expect(m.openGraph?.siteName).toBe("Orindle News");
    expect((m.twitter as Record<string, unknown> | undefined)?.card).toBe(
      "summary_large_image",
    );
    expect(m.robots).toBeUndefined();
  });

  it("marks noindex routes", () => {
    const m = pageMetadata({ title: "Search", description: "", path: "/search", noIndex: true });
    expect(m.robots).toEqual({ index: false, follow: true });
  });

  it("passes article timing only for article type", () => {
    const m = pageMetadata({
      title: "T",
      description: "",
      path: "/articles/x",
      ogType: "article",
      publishedTime: "2026-12-01T00:00:00.000Z",
      modifiedTime: "2026-12-02T00:00:00.000Z",
    });
    const og = m.openGraph as Record<string, unknown> | undefined;
    expect(og?.publishedTime).toBe("2026-12-01T00:00:00.000Z");
    expect(og?.modifiedTime).toBe("2026-12-02T00:00:00.000Z");
  });
});

describe("JSON-LD builders", () => {
  it("website + organization reference each other", () => {
    const site = websiteJsonLd() as Record<string, unknown>;
    const org = organizationJsonLd() as Record<string, unknown>;
    expect(site["@type"]).toBe("WebSite");
    expect(org["@type"]).toBe("NewsMediaOrganization");
    expect(site.publisher).toEqual({ "@id": "https://orindle.com/#organization" });
    expect(org["@id"]).toBe("https://orindle.com/#organization");
  });

  it("breadcrumbs are 1-based and absolute", () => {
    const bc = breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "About", path: "/about" },
    ]) as { itemListElement: Array<{ position: number; item: string }> };
    expect(bc.itemListElement[0].position).toBe(1);
    expect(bc.itemListElement[1].item).toBe("https://orindle.com/about");
  });

  it("article JSON-LD uses the single editorial byline and real dates", () => {
    const article = FIXTURE_ARTICLES[0];
    const ld = articleJsonLd(article) as Record<string, unknown>;
    expect(ld["@type"]).toBe("NewsArticle");
    expect(ld.headline).toBe(article.title);
    expect(ld.datePublished).toBe(article.publishedAt);
    expect(JSON.stringify(ld.author)).toContain("Orindle Editorial Team");
  });

  it("serializeJsonLd prevents script breakout", () => {
    const s = serializeJsonLd({ evil: "</script><script>alert(1)</script>" });
    expect(s).not.toContain("</script>");
    expect(s).toContain("\\u003c/script>");
  });
});
