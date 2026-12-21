import type { Metadata } from 'next';
import { AccountUnavailablePage } from '@/components/account-unavailable-page';
export const metadata: Metadata = { title: 'Listing analytics', robots: { index: false, follow: false } };
export default function AnalyticsPage() { return <AccountUnavailablePage title="Listing Analytics" description="Listing views and enquiries are not measured by a connected event service. This is not a zero-activity report, and ORINDLE does not calculate seller transaction revenue." returnPath="/analytics"/>; }
