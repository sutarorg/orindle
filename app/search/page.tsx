import type { Metadata } from 'next';
import { SearchBox } from '@/components/category-browse';
import { ListingFilters } from '@/components/listing-filters';
import { SearchResults } from '@/components/search-results';
import { parseSearch } from '@/lib/search-params';

export const metadata: Metadata = { title: 'Search listings', description: 'Search local classifieds by keyword and location.', robots: { index: false, follow: true } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const f = parseSearch(await searchParams);
  return <>
    <section className="page-intro search-intro"><div className="container page-heading search-heading">
      <span className="eyebrow">Search ORINDLE</span>
      <h1>{f.q ? `Results for “${f.q}”` : 'Find something nearby'}</h1>
      <p>Search by keyword and location. Your search stays in the page address so you can return to it later.</p>
      <SearchBox city={f.city} query={f.q} category={f.category} />
    </div></section>
    <section className="page-body listing-page-body"><div className="container">
      <ListingFilters key={JSON.stringify(f)} query={f.q} city={f.city} category={f.category} condition={f.condition} min={f.min} max={f.max} sort={f.sort}>
        <SearchResults filters={f} />
      </ListingFilters>
    </div></section>
  </>;
}
