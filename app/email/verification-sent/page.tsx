import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Check your email', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="EMAIL" state={{ eyebrow: 'EMAIL STATUS', title: 'Check your email', description: 'If this address can be registered, we have asked for a verification link to be sent to it.', detail: 'Open the link to verify your account. It can take a few minutes; check spam too.', primary: { label: 'Go to sign in', href: '/login' }, secondary: { label: 'Send a new link', href: '/verify-email' } }} />; }
