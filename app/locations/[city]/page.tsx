import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cities } from '@/lib/marketplace';
import { citySlug } from '@/lib/locations';
import { CategoryGrid } from '@/components/category-browse';
import { SearchResults } from '@/components/search-results';
import { parseSearch } from '@/lib/search-params';
import { indexable } from '@/lib/server/listings';

type Props = { params: Promise<{ city: string }> };
const find = (slug: string) => cities.find((c) => citySlug(c) === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const name = find(city);
  return { title: name ? `Classifieds in ${name}` : 'Location not found', alternates: { canonical: `/locations/${city}` }, robots: { index: Boolean(name) && await indexable(null, city), follow: true } };
}
export default async function CityPage({ params }: Props) {
  const name = find((await params).city);
  if (!name) notFound();
  return <>
    <section className="page-intro"><div className="container page-heading"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">{name}</span></nav><span className="eyebrow">Location</span><h1>Classifieds in {name}</h1><p>Published listings from sellers in {name}.</p></div></section>
    <section className="page-body"><div className="container"><SearchResults filters={parseSearch({ city: name })} /><div className="section-heading"><div><h2>Browse categories</h2></div></div><CategoryGrid /></div></section>
  </>;
}
