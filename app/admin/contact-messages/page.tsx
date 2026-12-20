import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'Contact messages' };

export default function Page() {
  return <AdminShell pageKey="contact-messages"><AdminPage pageKey="contact-messages" /></AdminShell>;
}
