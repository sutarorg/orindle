import type { Metadata } from 'next';
import { PolicyPage } from '@/components/legal/policy-page';
export const metadata: Metadata = { title: 'Cookie Policy', description: 'Information about cookies and similar technologies used by ORINDLE.', robots: { index: false, follow: true } };
export default function Page() { return <PolicyPage slug="cookies" />; }
