import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Email link status unavailable', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="EMAIL" state={{ eyebrow: 'EMAIL STATUS', title: 'Email link status unavailable', description: 'We can’t confirm whether this email link has expired.', detail: 'Link validation is not connected. Do not share verification links. Request a new link only when the account service is available.', primary: { label: 'Return to verification', href: '/verify-email' }, secondary: { label: 'Visit Help', href: '/help' } }} />; }
