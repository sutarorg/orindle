import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Request limit cannot be confirmed', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="429" state={{ eyebrow: 'SYSTEM STATUS', title: 'Request limit cannot be confirmed', description: 'We can’t verify whether a request limit was reached.', detail: 'Rate-limit enforcement and retry timing are not connected. Avoid repeatedly submitting the same action; try again later.', primary: { label: 'Go to homepage', href: '/' }, secondary: { label: 'Visit Help', href: '/help' } }} />; }
