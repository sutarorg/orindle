import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { CATEGORIES, TOPICS } from "@/lib/content";
import { FIXTURE_ARTICLES } from "@/lib/fixtures";
import { resolveSupabaseConfig } from "@/lib/server/env";

/**
 * Proxy (Next.js 16 middleware).
 *
 * Two responsibilities:
 *
 * 1. Supabase session refresh. Server Components cannot write cookies during
 *    render, so the `@supabase/ssr` browser/server clients rely on the proxy to
 *    rotate the auth cookie. Without this, a session expires while the user is
 *    still active. Identity is still verified in the route/layout with
 *    `auth.getUser()` — the proxy never authorises anything by itself.
 *
 * 2. Slug validation for dynamic public routes. With `cacheComponents` enabled,
 *    Next.js commits the prerendered shell (HTTP 200) before the page body runs,
 *    so `notFound()` inside `/articles|category|topics/[slug]` would produce a
 *    soft-404 (200 + not-found content). Resolving the refusal here, before the
 *    response starts, returns a genuine 404 while still serving the branded
 *    not-found page.
 */

const REWRITE_404 = "/__orindle-no-such-page__";

/**
 * Redirect a signed-out visitor away from a private workspace *before* the render
 * starts. The layout still verifies the session and the admin role — this gate only
 * saves a wasted render and, importantly, answers with a real 307 instead of a
 * streamed shell containing a client-side redirect.
 *
 * Skipped entirely when Supabase Auth is not configured: the layouts then own the
 * "not configured" explanation.
 */
function workspaceGate(request: NextRequest): NextResponse | null {
  if (!resolveSupabaseConfig().authReady) return null;

  const { pathname, search } = request.nextUrl;
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAdminLogin =
    pathname === "/admin/login" || pathname.startsWith("/admin/login/");
  const isAdvertiser =
    pathname === "/advertiser" || pathname.startsWith("/advertiser/");
  if (!isAdmin && !isAdvertiser) return null;
  if (isAdminLogin) return null;

  // Supabase session cookies are `sb-<ref>-auth-token`, possibly chunked with a
  // `.0`, `.1` suffix. Presence only — the layout verifies the token properly.
  const hasSession = request.cookies
    .getAll()
    .some(
      (cookie) =>
        cookie.name.startsWith("sb-") && cookie.name.includes("-auth-token"),
    );
  if (hasSession) return null;

  const next = `${pathname}${search}`;
  const target = isAdmin
    ? `/admin/login?next=${encodeURIComponent(next)}`
    : `/login?next=${encodeURIComponent(next)}`;
  const url = request.nextUrl.clone();
  url.pathname = target.split("?")[0];
  url.search = target.slice(target.indexOf("?"));
  return NextResponse.redirect(url, 307);
}

export async function proxy(request: NextRequest) {
  const gated = workspaceGate(request);
  if (gated) return gated;

  let response = await refreshSession(request);

  const { pathname } = request.nextUrl;
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length !== 2) return response;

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
      // Published article slugs are resolved by the page itself; fixtures are
      // recognised only in the isolated QA fixture build.
      known =
        process.env.ORINDLE_ENABLE_TEST_FIXTURES === "1" &&
        FIXTURE_ARTICLES.some((a) => a.slug === slug);
      if (!known) {
        return NextResponse.next();
      }
      break;
    default:
      return response;
  }

  if (!known) {
    return NextResponse.rewrite(new URL(REWRITE_404, request.url));
  }
  response = NextResponse.next();
  return response;
}

async function refreshSession(request: NextRequest): Promise<NextResponse> {
  const { url, anonKey: key } = resolveSupabaseConfig();
  if (!url || !key) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (values) => {
        for (const { name, value } of values) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of values) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // Touch the session so an expiring token is refreshed before the page renders.
  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: [
    /*
     * Everything except Next internals and static assets. Auth refresh must run on
     * dashboard routes too, so a tight matcher is not appropriate here.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2?)$).*)",
  ],
};
