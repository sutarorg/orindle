import type { Metadata } from 'next';
import { PolicyPage } from '@/components/legal/policy-page';
export const metadata: Metadata = { title: 'Terms of Service', description: 'Rules for using ORINDLE’s local classifieds marketplace.', robots: { index: false, follow: true } };
export default function Page() { return <PolicyPage slug="terms" />; }
