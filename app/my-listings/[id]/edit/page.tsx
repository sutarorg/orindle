import type { Metadata } from 'next';
import { AccountUnavailablePage } from '@/components/account-unavailable-page';
export const metadata: Metadata = { title: 'Edit listing', robots: { index: false, follow: false } };
export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) { await params; return <AccountUnavailablePage title="Edit listing" description="Listing ownership and editing cannot be verified because authentication and listing services are not connected." returnPath="/my-listings"/>; }
