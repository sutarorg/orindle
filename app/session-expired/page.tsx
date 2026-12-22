import type { Metadata } from 'next';
import { SystemStatePage } from '@/components/system-state-page';
export const metadata: Metadata = { title: 'Session ended', robots: { index: false, follow: false } };
export default function Page() { return <SystemStatePage code="SESSION" state={{ eyebrow: 'SYSTEM STATUS', title: 'Please sign in again', description: 'Your session may have expired or been signed out.', detail: 'Sign in to continue. Unsaved changes on the previous page may need to be entered again.', primary: { label: 'Go to sign in', href: '/login' }, secondary: { label: 'Go to homepage', href: '/' } }} />; }
