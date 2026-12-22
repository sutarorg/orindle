import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Email link not valid', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="EMAIL" state={{ eyebrow: 'EMAIL STATUS', title: 'That link is not valid', description: 'It may have expired or already been used.', detail: 'Request a new verification or password reset link. Links work once.', primary: { label: 'New verification link', href: '/verify-email' }, secondary: { label: 'Reset password', href: '/forgot-password' } }} />; }
