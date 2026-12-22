import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'No access', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="403" state={{ eyebrow: 'SYSTEM STATUS', title: 'You do not have access to this page', description: 'Your account does not have the permission needed.', detail: 'If you believe this is wrong, contact support.', primary: { label: 'Go to homepage', href: '/' }, secondary: { label: 'Contact support', href: '/contact' } }} />; }
