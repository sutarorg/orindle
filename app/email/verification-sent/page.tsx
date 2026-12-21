import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Email status unavailable', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="EMAIL" state={{ eyebrow: 'EMAIL STATUS', title: 'Email status unavailable', description: 'We can’t confirm whether a verification email was sent.', detail: 'Email delivery is not connected. Check the address you entered only after the email flow is available; this page does not claim delivery.', primary: { label: 'Return to verification', href: '/verify-email' }, secondary: { label: 'Visit Help', href: '/help' } }} />; }
