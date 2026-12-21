import type { Metadata } from 'next';
import { AccountUnavailablePage } from '@/components/account-unavailable-page';
export const metadata: Metadata = { title: 'Enquiries', robots: { index: false, follow: false } };
export default function EnquiriesPage() { return <AccountUnavailablePage title="Enquiries" description="Your conversations will appear here when an authenticated, participant-authorized messaging service exists." returnPath="/enquiries"/>; }
