import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'Reports and complaints' };

export default function Page() {
  return <AdminShell pageKey="reports"><AdminPage pageKey="reports" /></AdminShell>;
}
