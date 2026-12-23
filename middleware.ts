import { createServerClient } from '@supabase/ssr';
import { NextRequest, NextResponse } from 'next/server';
import { safeReturnPath } from '@/lib/auth';

const SAFE_AUTH_REASONS = new Set(['signed_out', 'expired', 'revoked', 'permission', 'unavailable']);
const RETURN_PATH_ROUTES = new Set(['/login', '/register', '/forgot-password']);

/**
 * 1. Strips untrusted query data from auth pages. 2. Refreshes the session cookie.
 * 3. Sets a per-request CSP nonce. This is NOT an authorization boundary.
 */
export async function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const originalSearch = url.search;
  if (url.pathname === '/auth/error' || RETURN_PATH_ROUTES.has(url.pathname)) {
    url.search = '';
    if (url.pathname === '/auth/error') {
      const reason = request.nextUrl.searchParams.get('reason');
      if (reason && SAFE_AUTH_REASONS.has(reason)) url.searchParams.set('reason', reason);
    } else {
      const requested = request.nextUrl.searchParams.get('next');
      const next = safeReturnPath(requested ?? undefined);
      if (requested && next !== '/') url.searchParams.set('next', next);
    }
    if (url.search !== originalSearch) return NextResponse.redirect(url);
  }

  const appEnv = process.env.APP_ENV ?? (process.env.NODE_ENV === 'production' ? 'production' : 'development');
  const strict = appEnv === 'production' || appEnv === 'staging';
  const nonce = btoa(crypto.randomUUID());
  const csp = [
    "default-src 'self'", `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self'",
    // Razorpay Subscription Checkout: iframe + its API. Checkout.js is nonce-loaded by the billing page.
    `connect-src 'self' https://api.razorpay.com https://checkout.razorpay.com${process.env.NODE_ENV === 'development' ? ' ws: wss:' : ''}`,
    "frame-src 'self' https://checkout.razorpay.com",
    "object-src 'none'", "base-uri 'self'", "form-action 'self'",
    // Previews outside staging/production are shown inside an iframe.
    ...(strict ? ["frame-ancestors 'none'", 'upgrade-insecure-requests'] : []),
  ].join('; ');

  const headers = new Headers(request.headers);
  headers.set('x-nonce', nonce);
  headers.set('content-security-policy', csp);
  let response = NextResponse.next({ request: { headers } });

  const supabaseUrl = process.env.SUPABASE_URL, key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (supabaseUrl && key && request.cookies.getAll().some((c) => c.name.startsWith('sb-'))) {
    const options = { httpOnly: true, sameSite: 'lax' as const, secure: strict, path: '/' };
    const supabase = createServerClient(supabaseUrl, key, {
      cookieOptions: options,
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          headers.set('cookie', request.cookies.toString());
          response = NextResponse.next({ request: { headers } });
          list.forEach(({ name, value, options: o }) => response.cookies.set(name, value, { ...o, ...options }));
        },
      },
    });
    await supabase.auth.getUser().catch(() => {});
    response.headers.set('Cache-Control', 'private, no-store');
  }
  response.headers.set('Content-Security-Policy', csp);
  return response;
}

// The upload route is excluded so Next does not buffer large bodies through middleware.
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|categories/.*\\.webp|.*\\.webp|media/|api/listings/[^/]+/images).*)'] };
