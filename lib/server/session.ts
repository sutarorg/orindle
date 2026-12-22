import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { withReturnPath } from '@/lib/auth';
import { asViewer, type DbIdentity } from './db';
import { isConfigured } from './env';
import { logError } from './log';

export type Viewer = DbIdentity & { email: string; verified: boolean };

/** Confirms the session with the auth server on every request. Never trusts cookie contents alone. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  if (!isConfigured()) return null;
  try {
    const supabase = await supabaseServer();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    let aal = 'aal1';
    const token = (await supabase.auth.getSession()).data.session?.access_token;
    // Safe to decode: getUser() above had the auth server validate this session.
    if (token) aal = JSON.parse(Buffer.from(token.split('.')[1] ?? '', 'base64url').toString() || '{}').aal ?? 'aal1';
    return { id: data.user.id, email: data.user.email ?? '', verified: Boolean(data.user.email_confirmed_at), aal };
  } catch (error) {
    logError('session', error);
    return null;
  }
});

export async function requireViewer(returnPath: string): Promise<Viewer> {
  if (!isConfigured()) redirect('/maintenance');
  const viewer = await getViewer();
  if (!viewer) redirect(withReturnPath('/login', returnPath));
  if (!viewer.verified) redirect('/verify-email');
  return viewer;
}

export const getCapabilities = cache(async (): Promise<Set<string>> => {
  const viewer = await getViewer();
  if (!viewer?.verified) return new Set();
  const rows = await asViewer(viewer, (q) => q<{ c: string }>('select public.my_capabilities() as c'));
  return new Set(rows.map((r) => r.c));
});

export async function requireCapability(capability: string, returnPath: string) {
  const viewer = await requireViewer(returnPath);
  const capabilities = await getCapabilities();
  if (!capabilities.has(capability)) redirect('/unauthorized');
  // Mandatory for every staff page; the database enforces the same rule independently.
  if (viewer.aal !== 'aal2') redirect(`/mfa?next=${encodeURIComponent(returnPath)}`);
  return { viewer, capabilities };
}
