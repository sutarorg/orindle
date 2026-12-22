'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { safeReturnPath } from '@/lib/auth';
import { email, uuid } from '@/lib/validation';
import { env } from '@/lib/server/env';
import { limit } from '@/lib/server/request';
import { getViewer } from '@/lib/server/session';
import { supabaseServer } from '@/lib/supabase/server';
import { logError } from '@/lib/server/log';
import type { ActionState } from '@/components/action-form';
import { fields, mutate, run } from './shared';

async function signedIn() {
  const viewer = await getViewer();
  if (!viewer?.verified) throw new Error('ORD:unauthenticated');
  return viewer;
}

export type EnrollState = ActionState & { factorId?: string; qr?: string; secret?: string };

/** A further factor can only be added from a session that already passed an existing one. */
export async function enrollFactor(): Promise<EnrollState> {
  return run('mfa-enroll', async () => {
    const viewer = await signedIn();
    await limit(`mfa:enroll:${viewer.id}`, 10, 3600);
    const { auth } = await supabaseServer();
    const factors = await auth.mfa.listFactors();
    if (factors.error) return { ok: false, message: 'Your security settings could not be read. Try again.' };
    if (factors.data.totp.length && viewer.aal !== 'aal2') throw new Error('ORD:mfa_required');
    for (const stale of factors.data.all.filter((f) => f.status === 'unverified')) await auth.mfa.unenroll({ factorId: stale.id });
    const { data, error } = await auth.mfa.enroll({ factorType: 'totp', friendlyName: `orindle-${Date.now()}` });
    if (error) { logError('mfa-enroll', error); return { ok: false, message: 'Setup could not be started.' }; }
    return { ok: true, message: 'Add this key to your authenticator app, then enter the six-digit code.', factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret } as EnrollState;
  }) as Promise<EnrollState>;
}

export async function verifyFactor(_: ActionState, form: FormData): Promise<ActionState> {
  return run('mfa-verify', async () => {
    const viewer = await signedIn();
    await limit(`mfa:verify:${viewer.id}`, 8, 900);
    const data = fields(form);
    const factorId = uuid.parse(data.factor);
    const code = z.string().regex(/^\d{6}$/, 'Enter the six-digit code.').parse(data.code);
    const { error } = await (await supabaseServer()).auth.mfa.challengeAndVerify({ factorId, code });
    if (error) return { ok: false, message: 'That code was not accepted. Check your device clock and try the next code.' };
    revalidatePath('/', 'layout');
    redirect(safeReturnPath(data.next));
  });
}

export async function changeEmail(_: ActionState, form: FormData): Promise<ActionState> {
  return run('change-email', async () => {
    const viewer = await signedIn();
    await limit(`email-change:${viewer.id}`, 5, 3600);
    const data = fields(form);
    const next = email.parse(data.email);
    const supabase = await supabaseServer();
    // Re-authentication: a borrowed, still-signed-in browser must not be able to move the account.
    const check = await supabase.auth.signInWithPassword({ email: viewer.email, password: data.password ?? '' });
    if (check.error) return { ok: false, message: 'Your current password is not correct.' };
    const { error } = await supabase.auth.updateUser({ email: next }, { emailRedirectTo: `${env().siteUrl}/auth/callback?next=/settings` });
    if (error) logError('change-email', error);
    // Same answer whether or not the address belongs to someone else.
    return { ok: true, message: 'If that address can be used, confirmation links have been sent. Your sign-in email changes only after you confirm.' };
  });
}

export async function acceptPolicy(_: ActionState, form: FormData): Promise<ActionState> {
  return run('accept-policy', async () => {
    const data = fields(form);
    if (data.consent !== 'on') return { ok: false, message: 'Confirm that you have read the Terms and Privacy notice.' };
    await mutate((q) => q('select public.accept_policy($1)', [data.version]));
    revalidatePath('/settings');
    return { ok: true, message: 'Recorded. Thank you.' };
  });
}
