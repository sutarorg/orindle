import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Session state unavailable', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="SESSION" state={{ eyebrow: 'SYSTEM STATUS', title: 'Session state unavailable', description: 'We can’t confirm whether your session is still active.', detail: 'There is no session service connected here. Sign in again only when account access is available; no session was ended or renewed by this page.', primary: { label: 'Go to sign in', href: '/login' }, secondary: { label: 'Go to homepage', href: '/' } }} />; }
