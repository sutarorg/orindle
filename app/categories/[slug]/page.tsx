import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { allCategories } from '@/lib/server/categories';
import { ListingFilters } from '@/components/listing-filters';
import { SearchResults } from '@/components/search-results';
import { parseSearch } from '@/lib/search-params';
import { indexable } from '@/lib/server/listings';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = (await allCategories()).find((item) => item.slug === slug);
  return { title: category ? `${category.name} listings` : 'Category not found', alternates: { canonical: `/categories/${slug}` }, robots: { index: Boolean(category?.active) && await indexable(slug, null), follow: true } };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = (await allCategories()).find((item) => item.slug === slug);
  if (!category) notFound();

  return <>
    <section className="page-intro category-intro">
      <div className="container page-heading">
        <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/categories">Categories</Link><span>/</span><span aria-current="page">{category.name}</span></nav>
        <span className="eyebrow">Browse category</span>
        <h1>{category.name}</h1>
        <p>{category.description}. Refine your search below.</p>
        {!category.active && <p className="notice">New listings are not being accepted in this category.</p>}
        <div className="category-quick-links"><Link href="/categories"><ArrowRight size={15} aria-hidden="true" /> All categories</Link><Link href="/search"><Search size={15} aria-hidden="true" /> Search all listings</Link></div>
      </div>
    </section>
    <section className="page-body listing-page-body">
      <div className="container">
        <ListingFilters category={category.slug} fixedCategory condition="" sort="newest"><SearchResults filters={parseSearch({ category: category.slug })} /></ListingFilters>
      </div>
    </section>
  </>;
}
