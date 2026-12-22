import type { Metadata } from 'next';
import Link from 'next/link';
import { AccountShell } from '@/components/page-shell';
import { ActionForm, SubmitButton } from '@/components/action-form';
import { deactivateAccount, requestPrivacy } from '@/app/actions/account';
import { signOut, updatePassword } from '@/app/actions/auth';
import { acceptPolicy, changeEmail } from '@/app/actions/security';
import { asViewer } from '@/lib/server/db';
import { requireViewer } from '@/lib/server/session';

export const metadata: Metadata = { title: 'Settings', robots: { index: false, follow: false } };
export default async function SettingsPage() {
  const viewer = await requireViewer('/settings');
  const [consent] = await asViewer(viewer, (q) => q<{ current_version: string | null; accepted: boolean }>('select * from public.my_consent_state()'));
  return <AccountShell current="/settings" title="Settings" description={`Signed in as ${viewer.email}`}>
    {consent?.current_version && !consent.accepted && <section className="content-panel"><h2>Updated Terms and Privacy notice</h2>
      <p>Version {consent.current_version} is in force. Posting and enquiries are paused until you accept it. Read the <Link className="text-link" href="/terms">Terms</Link> and <Link className="text-link" href="/privacy">Privacy notice</Link>.</p>
      <ActionForm action={acceptPolicy} hidden={{ version: consent.current_version }}>
        <label className="check-row"><input type="checkbox" name="consent" required /> I have read and accept them</label>
        <SubmitButton>Accept</SubmitButton>
      </ActionForm></section>}
    <section className="content-panel"><h2>Email address</h2>
      <ActionForm action={changeEmail} resetOnSuccess>
        <div className="field"><label htmlFor="s-email">New email address</label><input id="s-email" name="email" type="email" autoComplete="email" required /></div>
        <div className="field"><label htmlFor="s-current">Current password</label><input id="s-current" name="password" type="password" autoComplete="current-password" required /></div>
        <SubmitButton className="button button-outline">Change email</SubmitButton>
      </ActionForm></section>
    <section className="content-panel"><h2>Password</h2>
      <ActionForm action={updatePassword} resetOnSuccess>
        <div className="field"><label htmlFor="s-pw">New password</label><input id="s-pw" name="password" type="password" autoComplete="new-password" minLength={10} required /></div>
        <div className="field"><label htmlFor="s-pw2">Confirm new password</label><input id="s-pw2" name="confirm" type="password" autoComplete="new-password" required /></div>
        <SubmitButton>Change password</SubmitButton>
      </ActionForm></section>
    <section className="content-panel"><h2>Your data</h2>
      <p><a className="button button-outline" href="/api/account/export">Download my data (JSON)</a></p>
      <ActionForm action={requestPrivacy}>
        <div className="field"><label htmlFor="s-req">Request</label><select id="s-req" name="request"><option value="correction">Correct my data</option><option value="deletion">Delete my account and data</option></select></div>
        <div className="field"><label htmlFor="s-msg">Details (optional, 10+ characters)</label><textarea id="s-msg" name="message" maxLength={2000} /></div>
        <SubmitButton className="button button-outline">Send request</SubmitButton>
      </ActionForm>
      <p className="muted">Our team verifies the request before acting. Some records may need to be kept by law.</p></section>
    <section className="content-panel"><h2>Deactivate account</h2><p>Your live listings are paused, contact details are hidden and you are signed out. Reactivation requires support.</p>
      <ActionForm action={deactivateAccount}><div className="field"><label htmlFor="s-confirm">Type DEACTIVATE to confirm</label><input id="s-confirm" name="confirm" autoComplete="off" /></div><SubmitButton className="button button-outline">Deactivate my account</SubmitButton></ActionForm></section>
    <form action={signOut}><button className="button button-outline">Sign out</button></form>
    <p><Link className="text-link" href="/profile">Edit profile and contact visibility</Link></p>
  </AccountShell>;
}
