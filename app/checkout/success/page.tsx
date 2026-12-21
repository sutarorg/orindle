import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Payment status not verified', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="CHECKOUT" state={{ eyebrow: 'PAYMENT STATUS', title: 'Payment status not verified', description: 'No payment success has been confirmed.', detail: 'The browser cannot verify a payment, subscription activation, provider response or webhook. Check the account billing area after payment services are connected. Do not pay again based on this page alone.', primary: { label: 'Open billing', href: '/dashboard/billing' }, secondary: { label: 'View pricing', href: '/pricing' } }} />; }
