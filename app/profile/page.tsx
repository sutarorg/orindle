import type { Metadata } from 'next';
import { AccountUnavailablePage } from '@/components/account-unavailable-page';
export const metadata: Metadata = { title: 'My profile', robots: { index: false, follow: false } };
export default function ProfilePage() { return <AccountUnavailablePage title="My Profile" description="Profile details and visibility controls require a verified account session and a connected profile service." returnPath="/profile"/>; }
