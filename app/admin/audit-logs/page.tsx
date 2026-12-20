import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'Audit logs' };

export default function Page() {
  return <AdminShell pageKey="audit-logs"><AdminPage pageKey="audit-logs" /></AdminShell>;
}
