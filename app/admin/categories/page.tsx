import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'Categories' };

export default function Page() {
  return <AdminShell pageKey="categories"><AdminPage pageKey="categories" /></AdminShell>;
}
