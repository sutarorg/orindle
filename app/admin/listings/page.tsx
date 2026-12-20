import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'All listings' };

export default function Page() {
  return <AdminShell pageKey="listings"><AdminPage pageKey="listings" /></AdminShell>;
}
