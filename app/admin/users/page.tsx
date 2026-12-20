import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'Users' };

export default function Page() {
  return <AdminShell pageKey="users"><AdminPage pageKey="users" /></AdminShell>;
}
