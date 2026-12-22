import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Email verified', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="EMAIL" state={{ eyebrow: 'EMAIL STATUS', title: 'Email verification', description: 'If you just opened your verification link, your address is now verified.', detail: 'Sign-in status is confirmed on each account page, not by this screen.', primary: { label: 'Post an ad', href: '/post-ad' }, secondary: { label: 'Go to homepage', href: '/' } }} />; }
