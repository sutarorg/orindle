import { NextRequest, NextResponse } from 'next/server';
import { safeReturnPath } from '@/lib/auth';

const SAFE_AUTH_REASONS = new Set(['signed_out', 'expired', 'revoked', 'permission', 'unavailable']);
const RETURN_PATH_ROUTES = new Set(['/login', '/register', '/forgot-password']);

/** Strip untrusted provider details and invalid return destinations before auth RSC rendering. */
export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const originalSearch = url.search;
  url.search = '';
  if (url.pathname === '/auth/error') {
    const requestedReason = request.nextUrl.searchParams.get('reason');
    const safeReason = requestedReason && SAFE_AUTH_REASONS.has(requestedReason) ? requestedReason : undefined;
    if (safeReason) url.searchParams.set('reason', safeReason);
  } else if (RETURN_PATH_ROUTES.has(url.pathname)) {
    const requestedNext = request.nextUrl.searchParams.get('next');
    const next = safeReturnPath(requestedNext ?? undefined);
    if (requestedNext && next !== '/') url.searchParams.set('next', next);
  }
  if (url.search !== originalSearch) return NextResponse.redirect(url);
  return NextResponse.next();
}

export const config = { matcher: ['/auth/error', '/login', '/register', '/forgot-password'] };
