import type { Metadata } from 'next';
import { LegalUnavailablePage } from '@/components/legal/legal-unavailable-page';
export const metadata: Metadata = { title: 'Refund and Cancellation Policy · Information unavailable', description: 'Policy information unavailable; publication pending verified owner facts and qualified review.', robots: { index: false, follow: false } };
export default function Page() { return <LegalUnavailablePage document={{ route: '/refund-policy', title: 'Refund and Cancellation Policy', description: 'Information about Premium payments, cancellation and refunds.' }} />; }
