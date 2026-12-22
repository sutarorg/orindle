import type { Metadata } from 'next';
import { PolicyPage } from '@/components/legal/policy-page';
export const metadata: Metadata = { title: 'Privacy Policy', description: 'How ORINDLE handles personal information.', robots: { index: false, follow: true } };
export default function Page() { return <PolicyPage slug="privacy" />; }
