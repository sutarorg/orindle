import type { Metadata } from 'next';
import { PolicyPage } from '@/components/legal/policy-page';
export const metadata: Metadata = { title: 'Community Guidelines', description: 'Standards for respectful, honest and safer participation on ORINDLE.', robots: { index: false, follow: true } };
export default function Page() { return <PolicyPage slug="community-guidelines" />; }
