import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Email problem', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="EMAIL" state={{ eyebrow: 'EMAIL STATUS', title: 'Did not get an email?', description: 'Accepted by our email provider is not the same as delivered to your inbox.', detail: 'Check your spam folder and the address you typed, then request a new link.', primary: { label: 'New verification link', href: '/verify-email' }, secondary: { label: 'Visit Help', href: '/help' } }} />; }
