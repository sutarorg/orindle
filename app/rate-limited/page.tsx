import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Request limit cannot be confirmed', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="429" state={{ eyebrow: 'SYSTEM STATUS', title: 'Too many requests', description: 'Please wait a while before trying again.', detail: 'Nothing further was saved.', primary: { label: 'Go to homepage', href: '/' }, secondary: { label: 'Visit Help', href: '/help' } }} />; }
