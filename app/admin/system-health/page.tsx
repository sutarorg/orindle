import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'System health' };

export default function Page() {
  return <AdminShell pageKey="system-health"><AdminPage pageKey="system-health" /></AdminShell>;
}
