import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Service status unavailable', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="SERVICE" state={{ eyebrow: 'SYSTEM STATUS', title: 'Service status unavailable', description: 'We can’t confirm a maintenance window or service incident.', detail: 'This frontend has no live service-health connection. Try again later or visit Help for known product limitations.', primary: { label: 'Visit Help', href: '/help' }, secondary: { label: 'Go to homepage', href: '/' } }} />; }
