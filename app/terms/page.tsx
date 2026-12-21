import type { Metadata } from 'next';
import { LegalUnavailablePage } from '@/components/legal/legal-unavailable-page';
export const metadata: Metadata = { title: 'Terms of Service · Information unavailable', description: 'Policy information unavailable; publication pending verified owner facts and qualified review.', robots: { index: false, follow: false } };
export default function Page() { return <LegalUnavailablePage document={{ route: '/terms', title: 'Terms of Service', description: 'The terms governing use of the ORINDLE marketplace.' }} />; }
