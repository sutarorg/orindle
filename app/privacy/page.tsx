import type { Metadata } from 'next';
import { LegalUnavailablePage } from '@/components/legal/legal-unavailable-page';
export const metadata: Metadata = { title: 'Privacy Policy · Information unavailable', description: 'Policy information unavailable; publication pending verified owner facts and qualified review.', robots: { index: false, follow: false } };
export default function Page() { return <LegalUnavailablePage document={{ route: '/privacy', title: 'Privacy Policy', description: 'Information about personal data and privacy choices.' }} />; }
