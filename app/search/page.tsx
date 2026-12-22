import type { Metadata } from 'next';
import { SearchBox } from '@/components/site';
import { ListingFilters } from '@/components/listing-filters';

export const metadata: Metadata = {
  title: 'Search listings',
  description: 'Search local classifieds by keyword and location.',
  robots: { index: false, follow: true },
};

type Props = {
  searchParams: Promise<{ q?: string; city?: string; category?: string; condition?: string; min?: string; max?: string; sort?: string }>;
};

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams;
  const heading = params.q ? `Results for “${params.q}”` : 'Find something nearby';

  return <>
    <section className="page-intro search-intro">
      <div className="container page-heading search-heading">
        <span className="eyebrow">Search ORINDLE</span>
        <h1>{heading}</h1>
        <p>Search the marketplace by keyword and location. Your search stays in the page address so you can return to it later.</p>
        <SearchBox city={params.city ?? ''} query={params.q ?? ''} category={params.category ?? ''} />
      </div>
    </section>
    <section className="page-body listing-page-body">
      <div className="container">
        <ListingFilters
          query={params.q}
          city={params.city}
          category={params.category}
          condition={params.condition}
          min={params.min}
          max={params.max}
          sort={params.sort}
        />
      </div>
    </section>
  </>;
}
