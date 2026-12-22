import Link from 'next/link';
import { SlidersHorizontal, RotateCcw, ChevronDown } from 'lucide-react';
import { categories } from '@/lib/marketplace';

type Props = {
  query?: string;
  city?: string;
  category?: string;
  condition?: string;
  min?: string;
  max?: string;
  sort?: string;
  fixedCategory?: boolean;
};

function clearHref({ query, city, category, fixedCategory }: Props) {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (city) params.set('city', city);
  if (fixedCategory && category) params.set('category', category);
  const suffix = params.toString();
  return `/search${suffix ? `?${suffix}` : ''}`;
}

export function ListingFilters(props: Props) {
  const { query = '', city = '', category = '', condition = '', min = '', max = '', sort = 'newest', fixedCategory = false } = props;
  const categoryName = categories.find((item) => item.slug === category)?.name;

  return <form action="/search" className="listing-layout">
    {query && <input type="hidden" name="q" value={query} />}
    {city && <input type="hidden" name="city" value={city} />}
    {category && !fixedCategory && <input type="hidden" name="category" value={category} />}
    <aside className="filter-card" aria-labelledby="filter-title">
      <div className="filter-card-head">
        <span className="filter-symbol" aria-hidden="true"><SlidersHorizontal size={18} /></span>
        <div><h2 id="filter-title">Refine search</h2><p>Choose what matters to you</p></div>
      </div>
      {fixedCategory && categoryName && <div className="filter-field filter-category"><span className="filter-label">Category</span><div className="selected-category"><span>{categoryName}</span><Link href="/categories" aria-label="Change category">Change</Link></div><input type="hidden" name="category" value={category} /></div>}
      {!fixedCategory && <label className="filter-field filter-category"><span className="filter-label">Category</span><span className="select-wrap"><select name="category" defaultValue={category}><option value="">All categories</option>{categories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select><ChevronDown size={16} aria-hidden="true" /></span></label>}
      <fieldset className="filter-field filter-condition">
        <legend className="filter-label">Condition</legend>
        <label><input type="radio" name="condition" value="" defaultChecked={!condition} /><span>Any condition</span></label>
        <label><input type="radio" name="condition" value="new" defaultChecked={condition === 'new'} /><span>New</span></label>
        <label><input type="radio" name="condition" value="used" defaultChecked={condition === 'used'} /><span>Used</span></label>
      </fieldset>
      <fieldset className="filter-field filter-price">
        <legend className="filter-label">Price range</legend>
        <div className="price-inputs"><label><span className="sr-only">Minimum price in rupees</span><span aria-hidden="true">₹</span><input name="min" inputMode="numeric" pattern="[0-9]*" placeholder="Min" defaultValue={min} /></label><span className="price-divider" aria-hidden="true">–</span><label><span className="sr-only">Maximum price in rupees</span><span aria-hidden="true">₹</span><input name="max" inputMode="numeric" pattern="[0-9]*" placeholder="Max" defaultValue={max} /></label></div>
      </fieldset>
      <button className="button button-lime filter-apply" type="submit">Apply filters</button>
      <Link className="filter-clear" href={clearHref(props)}><RotateCcw size={14} aria-hidden="true" /> Clear filters</Link>
    </aside>
    <section className="listing-results" aria-label="Listing results">
      <div className="results-toolbar">
        <div><span className="results-kicker">Marketplace</span><h2>Listings</h2></div>
        <label className="sort-control"><span>Sort by</span><span className="select-wrap"><select name="sort" defaultValue={sort}><option value="newest">Recently added</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select><ChevronDown size={15} aria-hidden="true" /></span></label>
      </div>
      <div className="inventory-note"><span className="inventory-dot" aria-hidden="true" /><p>Live listings are not connected yet. Results will appear here when marketplace data is available.</p></div>
      <div className="listing-empty-wrap"><div className="empty-state"><span className="empty-icon"><SlidersHorizontal size={21} /></span><h3>No listings to show yet</h3><p>Try adjusting your filters, or browse categories while live listings are being connected.</p><Link className="text-link" href="/categories">Explore categories <span aria-hidden="true">→</span></Link></div></div>
    </section>
  </form>;
}
