import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { categories } from '@/lib/marketplace';
import { ListingFilters } from '@/components/listing-filters';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = categories.find((item) => item.slug === slug);
  return { title: category ? `${category.name} listings` : 'Category not found', robots: { index: false, follow: true } };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();

  return <>
    <section className="page-intro category-intro">
      <div className="container page-heading">
        <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/categories">Categories</Link><span>/</span><span aria-current="page">{category.name}</span></nav>
        <span className="eyebrow">Browse category</span>
        <h1>{category.name}</h1>
        <p>{category.description}. Refine your search below; current listing availability depends on the connected marketplace inventory.</p>
        <div className="category-quick-links"><Link href="/categories"><ArrowRight size={15} aria-hidden="true" /> All categories</Link><Link href="/search"><Search size={15} aria-hidden="true" /> Search all listings</Link></div>
      </div>
    </section>
    <section className="page-body listing-page-body">
      <div className="container">
        <ListingFilters category={category.slug} fixedCategory condition="" sort="newest" />
      </div>
    </section>
  </>;
}
