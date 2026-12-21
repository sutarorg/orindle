import type { Metadata } from 'next';
import { AccountUnavailablePage } from '@/components/account-unavailable-page';
export const metadata: Metadata = { title: 'Billing history', robots: { index: false, follow: false } };
export default function BillingPage() { return <AccountUnavailablePage title="Billing History" description="Only verified billing records for the signed-in account can appear here. No payment provider or billing ledger is connected." returnPath="/billing"/>; }
