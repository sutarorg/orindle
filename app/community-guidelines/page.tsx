import type { Metadata } from 'next';
import { LegalUnavailablePage } from '@/components/legal/legal-unavailable-page';
export const metadata: Metadata = { title: 'Community Guidelines · Information unavailable', description: 'Policy information unavailable; publication pending verified owner facts and qualified review.', robots: { index: false, follow: false } };
export default function Page() { return <LegalUnavailablePage document={{ route: '/community-guidelines', title: 'Community Guidelines', description: 'Standards for respectful and truthful marketplace participation.' }} />; }
