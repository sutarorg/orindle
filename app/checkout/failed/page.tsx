import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Payment status unavailable', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="CHECKOUT" state={{ eyebrow: 'PAYMENT STATUS', title: 'Payment status unavailable', description: 'We can’t confirm whether a payment failed.', detail: 'No payment provider is connected. This page cannot confirm a charge, refund or subscription change. Check your bank or provider directly before trying again.', primary: { label: 'View pricing', href: '/pricing' }, secondary: { label: 'Visit Help', href: '/help' } }} />; }
