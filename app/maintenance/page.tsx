import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Service unavailable', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="SERVICE" state={{ eyebrow: 'SYSTEM STATUS', title: 'This part of ORINDLE is unavailable', description: 'Account services cannot be reached right now.', detail: 'Nothing was changed. Please try again later.', primary: { label: 'Go to homepage', href: '/' }, secondary: { label: 'Visit Help', href: '/help' } }} />; }
