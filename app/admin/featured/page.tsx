import type { Metadata } from 'next';
import { StaffPage } from '@/components/admin/staff-page';

export const metadata: Metadata = { title: 'Featured listings' };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  return <StaffPage pageKey="featured-listings" query={await searchParams} />;
}
