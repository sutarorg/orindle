import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'Content management' };

export default function Page() {
  return <AdminShell pageKey="content"><AdminPage pageKey="content" /></AdminShell>;
}
