import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Listing unavailable', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="LISTING" state={{ eyebrow: 'SYSTEM STATUS', title: 'Listing unavailable', description: 'This listing could not be confirmed as available.', detail: 'Listing data is not connected. We can’t tell whether it was removed, sold, expired or temporarily unavailable.', primary: { label: 'Search listings', href: '/search' }, secondary: { label: 'Browse categories', href: '/categories' } }} />; }
