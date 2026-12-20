import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'Support inbox' };

export default function Page() {
  return <AdminShell pageKey="support"><AdminPage pageKey="support" /></AdminShell>;
}
