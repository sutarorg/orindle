import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { env } from '@/lib/server/env';

/** httpOnly is possible because the browser never talks to Supabase directly. */
export const cookieOptions = () => ({ httpOnly: true, sameSite: 'lax' as const, secure: ['production', 'staging'].includes(env().appEnv), path: '/' });

export async function supabaseServer() {
  const { supabaseUrl, publishableKey } = env();
  if (!supabaseUrl || !publishableKey) throw new Error('ORD:unavailable');
  const store = await cookies();
  return createServerClient(supabaseUrl, publishableKey, {
    cookieOptions: cookieOptions(),
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try { list.forEach(({ name, value, options }) => store.set(name, value, { ...options, ...cookieOptions() })); }
        catch { /* Server Components cannot set cookies; middleware refreshes them. */ }
      },
    },
  });
}

export function supabaseAdmin() {
  const { supabaseUrl, serviceKey } = env();
  if (!supabaseUrl || !serviceKey) throw new Error('ORD:unavailable');
  return createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
}
