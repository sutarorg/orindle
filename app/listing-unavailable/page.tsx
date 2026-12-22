import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Listing unavailable', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="LISTING" state={{ eyebrow: 'SYSTEM STATUS', title: 'Listing unavailable', description: 'This listing is not public. It may have been sold, removed or expired.', detail: 'Search for similar items.', primary: { label: 'Search listings', href: '/search' }, secondary: { label: 'Browse categories', href: '/categories' } }} />; }
