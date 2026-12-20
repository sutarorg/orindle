import type { Metadata } from 'next';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'SEO landing pages' };

export default function Page() {
  return <AdminShell pageKey="seo-pages"><AdminPage pageKey="seo-pages" /></AdminShell>;
}
