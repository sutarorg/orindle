import type { Metadata } from 'next';
import { AccountShell } from '@/components/page-shell';
import { ProfileEditor, type ProfileInitialData } from '@/components/account/profile-editor';
import { requireViewer } from '@/lib/server/session';
import { asViewer } from '@/lib/server/db';

export const metadata: Metadata = { title: 'Profile', robots: { index: false, follow: false } };

type ProfileRow = {
  username: string;
  display_name: string;
  bio: string | null;
  state: string | null;
  city: string | null;
  created_at: Date | null;
  phone: string | null;
  show_call: boolean;
  show_whatsapp: boolean;
  enquiry_email: boolean;
  marketing_consent: boolean;
};

export default async function ProfilePage() {
  const viewer = await requireViewer('/profile');
  const [row] = await asViewer(viewer, (q) =>
    q<ProfileRow>(
      `select p.username, p.display_name, p.bio, p.state, p.city, p.created_at,
              c.phone, c.show_call, c.show_whatsapp, c.enquiry_email, c.marketing_consent
       from public.profiles p
       join public.private_contacts c on c.user_id = p.id
       where p.id = $1`,
      [viewer.id]
    )
  );

  const initial: ProfileInitialData = {
    username: row?.username ?? '',
    display_name: row?.display_name ?? '',
    bio: row?.bio ?? '',
    state: row?.state ?? '',
    city: row?.city ?? '',
    phone: row?.phone ?? '',
    show_call: Boolean(row?.show_call),
    show_whatsapp: Boolean(row?.show_whatsapp),
    enquiry_email: row ? Boolean(row.enquiry_email) : true,
    marketing_consent: Boolean(row?.marketing_consent),
    memberSinceYear: row?.created_at ? new Date(row.created_at).getUTCFullYear() : null,
  };

  return (
    <AccountShell
      current="/profile"
      title="Profile"
      description="Manage how you appear to local buyers and control private contact and enquiry notification settings."
    >
      <ProfileEditor initial={initial} />
    </AccountShell>
  );
}
