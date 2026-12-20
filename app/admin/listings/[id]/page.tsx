import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'Listing detail' };

type Props = { params: Promise<{ id: string }> };

export default async function Page({ params }: Props) {
  const { id } = await params;
  const safeId = decodeURIComponent(id).slice(0, 120);
  return <AdminShell pageKey="listing-detail" recordId={safeId}><AdminPage pageKey="listing-detail" recordId={safeId} /></AdminShell>;
}
