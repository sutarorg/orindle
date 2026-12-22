import type { Metadata } from 'next';
import { StaffPage } from '@/components/admin/staff-page';

export const metadata: Metadata = { title: 'Platform settings' };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  return <StaffPage pageKey="settings" query={await searchParams} />;
}
