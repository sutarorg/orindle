import type { Metadata } from 'next';
import { PolicyPage } from '@/components/legal/policy-page';
export const metadata: Metadata = { title: 'Grievance Redressal', description: 'ORINDLE support response target and current grievance-channel status.', robots: { index: false, follow: true } };
export default function Page() { return <PolicyPage slug="grievance" />; }
