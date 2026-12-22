import { ListingCards } from './listing-card';
import { ListingEmpty } from './site';
import { recentListings } from '@/lib/server/listings';
import { isConfigured } from '@/lib/server/env';
import { logError } from '@/lib/server/log';

export async function RecentListings() {
  if (isConfigured()) {
    try { const items = await recentListings(); if (items.length) return <ListingCards items={items} />; }
    catch (error) { logError('home', error); return <p className="notice">Recent listings are temporarily unavailable.</p>; }
  }
  return <ListingEmpty compact />;
}
