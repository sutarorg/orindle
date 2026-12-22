'use server';
import { redirect } from 'next/navigation';
import { email, password } from '@/lib/validation';
import { safeReturnPath } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';
import { env, isConfigured } from '@/lib/server/env';
import { keyedHash, limit, visitor } from '@/lib/server/request';
import { approvedPolicy } from '@/lib/server/policy';
import type { ActionState } from '@/components/action-form';
import { fields, run } from './shared';


async function guard(kind: string, address?: string) {
  if (!isConfigured()) throw new Error('ORD:unavailable');
  const { ipHash } = await visitor();
  await limit(`auth:${kind}:ip:${ipHash}`, 20, 900);
  if (address) await limit(`auth:${kind}:acct:${keyedHash(address)}`, 8, 900);
}

export async function register(_: ActionState, form: FormData): Promise<ActionState> {
  return run('register', async () => {
    const data = fields(form);
    const address = email.parse(data.email);
    const secret = password.parse(data.password);
    if (secret !== data.confirm) return { ok: false, message: 'The passwords do not match.' };
    if (data.consent !== 'on') return { ok: false, message: 'Confirm that you have read the Terms and Privacy notice.' };
    await guard('register', address);
    // Staging and production accept accounts only against the approved text that is actually deployed.
    const version = await approvedPolicy();
    if (!version && ['staging', 'production'].includes(env().appEnv)) return { ok: false, message: 'Registration is not open yet. No account was created.' };
    const supabase = await supabaseServer();
    const next = safeReturnPath(data.next);
    const { error } = await supabase.auth.signUp({
      email: address, password: secret,
      options: { data: { display_name: (data.name ?? '').trim().slice(0, 60), notice_version: version ?? 'prelaunch-unapproved' }, emailRedirectTo: `${env().siteUrl}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    // Same answer whether or not the address already has an account.
    if (error && !/already registered/i.test(error.message)) return { ok: false, message: error.status === 429 ? 'Too many attempts. Please wait and try again.' : 'We could not create the account. Check your password and try again.' };
    redirect('/email/verification-sent');
  });
}

export async function signIn(_: ActionState, form: FormData): Promise<ActionState> {
  return run('signin', async () => {
    const data = fields(form);
    const address = email.parse(data.email);
    await guard('signin', address);
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.signInWithPassword({ email: address, password: data.password ?? '' });
    if (error) return { ok: false, message: error.code === 'email_not_confirmed' ? 'Verify your email first. You can request a new link below.' : 'Email or password is incorrect.' };
    redirect(safeReturnPath(data.next));
  });
}

export async function signOut() {
  if (isConfigured()) await (await supabaseServer()).auth.signOut();
  redirect('/login');
}

export async function requestPasswordReset(_: ActionState, form: FormData): Promise<ActionState> {
  return run('reset-request', async () => {
    const address = email.parse(fields(form).email);
    await guard('reset', address);
    await (await supabaseServer()).auth.resetPasswordForEmail(address, { redirectTo: `${env().siteUrl}/auth/callback?next=/reset-password` });
    return { ok: true, message: 'If an account exists for that address, a password reset link is on its way.' };
  });
}

export async function resendVerification(_: ActionState, form: FormData): Promise<ActionState> {
  return run('resend', async () => {
    const address = email.parse(fields(form).email);
    await guard('resend', address);
    await (await supabaseServer()).auth.resend({ type: 'signup', email: address });
    return { ok: true, message: 'If that address has an unverified account, a new link is on its way.' };
  });
}

export async function updatePassword(_: ActionState, form: FormData): Promise<ActionState> {
  return run('password', async () => {
    const data = fields(form);
    const secret = password.parse(data.password);
    if (secret !== data.confirm) return { ok: false, message: 'The passwords do not match.' };
    await guard('update-password');
    const supabase = await supabaseServer();
    const { data: session } = await supabase.auth.getUser();
    if (!session.user) return { ok: false, message: 'This reset link has expired or was already used. Request a new one.' };
    const { error } = await supabase.auth.updateUser({ password: secret });
    if (error) return { ok: false, message: error.code === 'same_password' ? 'Choose a password you have not used here before.' : 'Your password was not changed. Try a different password.' };
    await supabase.auth.signOut({ scope: 'others' });
    return { ok: true, message: 'Your password was changed. Other sessions were signed out.' };
  });
}
