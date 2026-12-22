import type { Metadata } from 'next';
import { PolicyPage } from '@/components/legal/policy-page';
export const metadata: Metadata = { title: 'Privacy Policy', description: 'Privacy information about the current ORINDLE frontend and its connected services.', robots: { index: false, follow: true } };
export default function Page() { return <PolicyPage slug="privacy" />; }
