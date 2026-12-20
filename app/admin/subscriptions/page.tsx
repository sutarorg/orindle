import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'Subscriptions' };

export default function Page() {
  return <AdminShell pageKey="subscriptions"><AdminPage pageKey="subscriptions" /></AdminShell>;
}
