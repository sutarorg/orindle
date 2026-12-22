import type { Metadata } from 'next';
import Link from 'next/link';
import { AccountShell } from '@/components/page-shell';
import { ActionForm, SubmitButton } from '@/components/action-form';
import { deactivateAccount, requestPrivacy } from '@/app/actions/account';
import { signOut, updatePassword } from '@/app/actions/auth';
import { requireViewer } from '@/lib/server/session';

export const metadata: Metadata = { title: 'Settings', robots: { index: false, follow: false } };
export default async function SettingsPage() {
  const viewer = await requireViewer('/settings');
  return <AccountShell current="/settings" title="Settings" description={`Signed in as ${viewer.email}`}>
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
