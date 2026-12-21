import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Email verification not confirmed', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="EMAIL" state={{ eyebrow: 'EMAIL STATUS', title: 'Email verification not confirmed', description: 'We can’t confirm that an email address was verified.', detail: 'No verification token or email provider is connected. This page does not change account status.', primary: { label: 'Go to sign in', href: '/login' }, secondary: { label: 'Visit Help', href: '/help' } }} />; }
