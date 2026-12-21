import type { Metadata } from 'next';
import { LegalUnavailablePage } from '@/components/legal/legal-unavailable-page';
export const metadata: Metadata = { title: 'Prohibited Items · Information unavailable', description: 'Policy information unavailable; publication pending verified owner facts and qualified review.', robots: { index: false, follow: false } };
export default function Page() { return <LegalUnavailablePage document={{ route: '/prohibited-items', title: 'Prohibited Items', description: 'Items and activity that may not be listed on ORINDLE.' }} />; }
