import type { Metadata } from 'next';
import { PolicyPage } from '@/components/legal/policy-page';
export const metadata: Metadata = { title: 'Refund and Cancellation Policy', description: 'ORINDLE Premium cancellation and no-refunds policy.', robots: { index: false, follow: true } };
export default function Page() { return <PolicyPage slug="refund-policy" />; }
