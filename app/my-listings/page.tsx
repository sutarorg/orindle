import type { Metadata } from 'next';
import { AccountUnavailablePage } from '@/components/account-unavailable-page';
export const metadata: Metadata = { title: 'My listings', robots: { index: false, follow: false } };
export default function MyListingsPage() { return <AccountUnavailablePage title="My Listings" description="Your advertisements and their current status belong here when seller services are connected." returnPath="/my-listings"/>; }
