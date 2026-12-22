import type { Metadata } from 'next';
import { StaffPage } from '@/components/admin/staff-page';

export const metadata: Metadata = { title: 'User detail' };

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  return <StaffPage pageKey="user-detail" recordId={(await params).id} query={await searchParams} />;
}
