import { NextResponse, type NextRequest } from 'next/server';
import { safeReturnPath } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';
import { env, isConfigured } from '@/lib/server/env';

/** Email-template link: /auth/confirm?token_hash=…&type=signup|recovery|email_change. Single use, expiring. */
export async function GET(request: NextRequest) {
  const base = env().siteUrl ?? request.nextUrl.origin;
  const query = request.nextUrl.searchParams;
  const token = query.get('token_hash');
  const type = query.get('type');
  if (isConfigured() && token && (type === 'signup' || type === 'email' || type === 'recovery' || type === 'email_change')) {
    const { error } = await (await supabaseServer()).auth.verifyOtp({ token_hash: token, type });
    if (!error) {
      const next = type === 'recovery' ? '/reset-password' : safeReturnPath(query.get('next') ?? '/email/verified');
      return NextResponse.redirect(new URL(next, base));
    }
  }
  return NextResponse.redirect(new URL('/email/expired', base));
}
