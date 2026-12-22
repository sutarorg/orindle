import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Search } from 'lucide-react';
import { cities } from '@/lib/marketplace';
import { openCategories } from '@/lib/server/categories';

export async function CategoryGrid({ compact = false }: { compact?: boolean }) {
  const categories = await openCategories();
  const shown = compact ? categories.slice(0, 8) : categories;
  return <div className={`category-grid ${compact ? 'category-grid-compact' : ''}`}>{shown.map(({ name, slug, image, description }) => <Link className="category-tile" href={`/categories/${slug}`} key={slug}><span className="category-image">{image ? <Image src={image} alt="" fill sizes={compact ? '(max-width: 680px) 52px, 76px' : '(max-width: 680px) 44vw, 180px'} /> : <Search size={28} aria-hidden="true" />}</span><span className="category-name">{name}</span>{!compact && <span className="category-desc">{description}</span>}</Link>)}</div>;
}
export async function SearchBox({ compact = false, city = '', query = '', category = '' }: { compact?: boolean; city?: string; query?: string; category?: string }) {
  const categoryName = category ? (await openCategories()).find((item) => item.slug === category)?.name : undefined;
  return <form action="/search" className={`search-box ${compact ? 'search-box-compact' : ''}`} role="search">
    <label className="search-location"><MapPin size={18}/><span className="sr-only">Location</span><select name="city" defaultValue={city}><option value="">All India</option>{cities.map((name) => <option key={name}>{name}</option>)}</select></label>
    {category && <input type="hidden" name="category" value={category}/>}
    <label className={`search-query ${categoryName ? 'has-search-category' : ''}`}>
      <span className="sr-only">Search for an item</span>
      {categoryName && <span className="search-category-chip" aria-label={`Selected category: ${categoryName}`}>{categoryName}</span>}
      <input name="q" placeholder={categoryName ? 'Search this category' : 'What are you looking for?'} defaultValue={query}/>
    </label>
    <button className="button button-lime search-submit" type="submit" aria-label="Search"><Search size={17}/><span>Search</span></button>
  </form>;
}
