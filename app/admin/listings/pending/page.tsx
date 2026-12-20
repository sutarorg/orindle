import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'Pending moderation' };

export default function Page() {
  return <AdminShell pageKey="pending-moderation"><AdminPage pageKey="pending-moderation" /></AdminShell>;
}
