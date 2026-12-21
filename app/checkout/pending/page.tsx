import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Payment status pending', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="CHECKOUT" state={{ eyebrow: 'PAYMENT STATUS', title: 'Payment status pending', description: 'The payment result has not been confirmed.', detail: 'No provider or webhook status is available here. Do not treat this page as a receipt or proof of subscription activation. Check your account after the payment integration is available.', primary: { label: 'Open billing', href: '/dashboard/billing' }, secondary: { label: 'Visit Help', href: '/help' } }} />; }
