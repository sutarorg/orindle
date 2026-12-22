import type { Metadata } from 'next';
import { PolicyPage } from '@/components/legal/policy-page';
export const metadata: Metadata = { title: 'Prohibited Items', description: 'Items and listings that are not permitted on ORINDLE.', robots: { index: false, follow: true } };
export default function Page() { return <PolicyPage slug="prohibited-items" />; }
