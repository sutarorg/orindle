import Link from 'next/link';
import { ListingCards } from './listing-card';
import { searchListings } from '@/lib/server/listings';
import type { SearchFilters } from '@/lib/search-params';
import { isConfigured } from '@/lib/server/env';
import { logError } from '@/lib/server/log';

export async function SearchResults({ filters }: { filters: SearchFilters }) {
  let data: Awaited<ReturnType<typeof searchListings>> | null = null;
  if (isConfigured()) { try { data = await searchListings(filters); } catch (error) { logError('search', error); } }
  if (!data) return <div className="empty-state"><h3>Listings are temporarily unavailable</h3><p>We could not load results. This does not mean there are no listings.</p></div>;
  const page = (n: number) => `/search?${new URLSearchParams(Object.entries({ ...filters, page: String(n) }).filter(([, v]) => v) as [string, string][])}`;
  return <>
    {data.sponsored.length > 0 && <section className="sponsored-block" aria-labelledby="sponsored-title"><h3 id="sponsored-title">Sponsored</h3><p className="muted">Premium sellers and listings chosen by ORINDLE that match your filters. They are not repeated below.</p><ListingCards items={data.sponsored} /></section>}
    <p role="status">{data.total} listing{data.total === 1 ? '' : 's'} · <Link className="text-link" href="/how-it-works#ranking">How results are ordered</Link></p>
    {data.items.length ? <ListingCards items={data.items} /> : data.sponsored.length ? null : <div className="empty-state"><h3>No listings match yet</h3><p>Try removing a filter or searching a different word.</p><Link className="text-link" href="/categories">Explore categories</Link></div>}
    <nav className="pager" aria-label="Result pages">{filters.page > 1 && <Link className="button button-outline button-small" href={page(filters.page - 1)}>Previous</Link>}{data.hasNext && <Link className="button button-outline button-small" href={page(filters.page + 1)}>Next</Link>}</nav>
  </>;
}
