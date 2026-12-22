import { NextResponse, type NextRequest } from 'next/server';
import { safeReturnPath } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';
import { env, isConfigured } from '@/lib/server/env';

/** PKCE code exchange. Destination is re-validated here. */
export async function GET(request: NextRequest) {
  const base = env().siteUrl ?? request.nextUrl.origin;
  const code = request.nextUrl.searchParams.get('code');
  if (isConfigured() && code && /^[\w-]{8,200}$/.test(code)) {
    const { error } = await (await supabaseServer()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeReturnPath(request.nextUrl.searchParams.get('next') ?? '/'), base));
  }
  return NextResponse.redirect(new URL('/email/expired', base));
}
