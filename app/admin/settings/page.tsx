import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'Platform settings' };

export default function Page() {
  return <AdminShell pageKey="settings"><AdminPage pageKey="settings" /></AdminShell>;
}
