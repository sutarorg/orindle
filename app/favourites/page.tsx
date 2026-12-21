import type { Metadata } from 'next';
import { AccountUnavailablePage } from '@/components/account-unavailable-page';
export const metadata: Metadata = { title: 'Favourites', robots: { index: false, follow: false } };
export default function FavouritesPage() { return <AccountUnavailablePage title="Favourites" description="Saved public advertisements will appear here when sign-in and favourites storage are available." returnPath="/favourites"/>; }
