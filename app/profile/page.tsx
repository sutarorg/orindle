import type { Metadata } from 'next';
import Link from 'next/link';
import { AccountShell } from '@/components/page-shell';
import { ActionForm, SubmitButton } from '@/components/action-form';
import { updateProfile } from '@/app/actions/account';
import { requireViewer } from '@/lib/server/session';
import { asViewer } from '@/lib/server/db';
import { STATES } from '@/lib/locations';

export const metadata: Metadata = { title: 'Profile', robots: { index: false, follow: false } };
export default async function ProfilePage() {
  const viewer = await requireViewer('/profile');
  const [p] = await asViewer(viewer, (q) => q<{ username: string; display_name: string; bio: string; city: string | null; state: string | null; phone: string | null; show_call: boolean; show_whatsapp: boolean; enquiry_email: boolean; marketing_consent: boolean }>(
    'select p.username, p.display_name, p.bio, p.city, p.state, c.phone, c.show_call, c.show_whatsapp, c.enquiry_email, c.marketing_consent from public.profiles p join public.private_contacts c on c.user_id = p.id where p.id = $1', [viewer.id]));
  const check = (name: keyof NonNullable<typeof p>, text: string) => <label className="check"><input type="checkbox" name={name} defaultChecked={Boolean(p![name])} /> {text}</label>;
  return <AccountShell current="/profile" title="Profile" description="Choose what buyers can see. Your email is never shown publicly.">
    <p><Link className="text-link" href={`/seller/${p!.username}`}>View your public profile</Link></p>
    <ActionForm action={updateProfile} className="form-fields content-panel">
      <div className="field"><label htmlFor="p-name">Display name (public)</label><input id="p-name" name="display_name" maxLength={60} required defaultValue={p!.display_name} /></div>
      <div className="field"><label htmlFor="p-user">Username (public)</label><input id="p-user" name="username" maxLength={30} required defaultValue={p!.username} /></div>
      <div className="field"><label htmlFor="p-bio">About you (public)</label><textarea id="p-bio" name="bio" maxLength={500} defaultValue={p!.bio} /></div>
      <div className="field-row"><div className="field"><label htmlFor="p-state">State</label><select id="p-state" name="state" defaultValue={p!.state ?? ''}><option value="">Choose</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select></div>
        <div className="field"><label htmlFor="p-city">City</label><input id="p-city" name="city" maxLength={60} defaultValue={p!.city ?? ''} /></div></div>
      <div className="field"><label htmlFor="p-phone">Mobile number (private)</label><input id="p-phone" name="phone" type="tel" autoComplete="tel" defaultValue={p!.phone ?? ''} /><small>Not verified. Shown only to people who ask for contact options, if you allow it below.</small></div>
      <fieldset className="field"><legend>Contact and notifications</legend>
        {check('show_call', 'Let buyers call this number')}{check('show_whatsapp', 'Let buyers message this number on WhatsApp')}
        {check('enquiry_email', 'Email me when I receive an enquiry')}{check('marketing_consent', 'Send me ORINDLE offers and news (optional)')}
      </fieldset>
      <SubmitButton>Save profile</SubmitButton>
    </ActionForm>
  </AccountShell>;
}
