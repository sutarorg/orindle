import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Access cannot be verified', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="403" state={{ eyebrow: 'SYSTEM STATUS', title: 'Access cannot be verified', description: 'We can’t confirm that you have permission to view this page.', detail: 'Authentication and authorization are not connected in this frontend. No access decision or role check was performed.', primary: { label: 'Sign in', href: '/login' }, secondary: { label: 'Visit Help', href: '/help' } }} />; }
