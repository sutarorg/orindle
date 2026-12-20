import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'Removed listings' };

export default function Page() {
  return <AdminShell pageKey="removed-listings"><AdminPage pageKey="removed-listings" /></AdminShell>;
}
