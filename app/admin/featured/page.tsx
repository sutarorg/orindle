import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'Featured listings' };

export default function Page() {
  return <AdminShell pageKey="featured-listings"><AdminPage pageKey="featured-listings" /></AdminShell>;
}
