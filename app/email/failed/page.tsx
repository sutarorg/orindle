import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Email delivery status unavailable', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="EMAIL" state={{ eyebrow: 'EMAIL STATUS', title: 'Email delivery status unavailable', description: 'We can’t confirm whether an email was delivered.', detail: 'No email service is connected, so no delivery or failure result is known.', primary: { label: 'View contact status', href: '/contact' }, secondary: { label: 'Visit Help', href: '/help' } }} />; }
