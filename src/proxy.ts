import { NextResponse, type NextRequest } from "next/server";
import { CATEGORIES, TOPICS } from "@/lib/content";
import { FIXTURE_ARTICLES } from "@/lib/fixtures";

/**
 * Slug validation for dynamic public routes.
 *
 * Why this exists: with `cacheComponents` enabled, Next.js commits the
 * prerendered shell (HTTP 200) before the page body runs, so `notFound()`
 * inside `/articles|category|topics/[slug]` would otherwise produce a
 * soft-404 (200 + not-found content) — a known Next.js issue
 * (vercel/next.js#98518). Resolving the refusal in the proxy, before the
 * response starts, is the reliable way to return a genuine 404 while still
 * serving the branded not-found page (the rewrite target has no matching
 * route, so Next handles it exactly like a directly-visited unknown URL).
 *
 * Stage 4: replace the article branch with a real published-slug lookup
 * (Supabase) while keeping this contract: unknown slug → true HTTP 404.
 */

const REWRITE_404 = "/__orindle-no-such-page__";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length !== 2) return NextResponse.next();

  const [base, rawSlug] = segments;
  let slug: string;
  try {
    slug = decodeURIComponent(rawSlug);
  } catch {
    return NextResponse.rewrite(new URL(REWRITE_404, request.url));
  }

  let known: boolean;
  switch (base) {
    case "category":
      known = CATEGORIES.some((c) => c.slug === slug);
      break;
    case "topics":
      known = TOPICS.some((t) => t.slug === slug);
      break;
    case "articles":
      // No published articles exist in Stage 1 (empty mode). Fixture slugs are
      // only recognised when the QA fixture build is running — never in prod.
      known =
        process.env.ORINDLE_ENABLE_TEST_FIXTURES === "1" &&
        FIXTURE_ARTICLES.some((a) => a.slug === slug);
      break;
    default:
      return NextResponse.next();
  }

  if (!known) {
    return NextResponse.rewrite(new URL(REWRITE_404, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/articles/:path*", "/category/:path*", "/topics/:path*"],
};
