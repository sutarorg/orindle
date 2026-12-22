import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cities } from '@/lib/marketplace';
import { allCategories } from '@/lib/server/categories';
import { citySlug } from '@/lib/locations';
import { SearchResults } from '@/components/search-results';
import { parseSearch } from '@/lib/search-params';
import { indexable } from '@/lib/server/listings';

type Props = { params: Promise<{ city: string; category: string }> };
async function resolve(params: Props['params']) {
  const { city, category } = await params;
  return { city, name: cities.find((c) => citySlug(c) === city), cat: (await allCategories()).find((c) => c.slug === category) };
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, name, cat } = await resolve(params);
  return { title: name && cat ? `${cat.name} in ${name}` : 'Page not found', alternates: { canonical: `/locations/${city}/${cat?.slug ?? ''}` }, robots: { index: Boolean(name && cat?.active) && await indexable(cat!.slug, city), follow: true } };
}
export default async function CityCategoryPage({ params }: Props) {
  const { city, name, cat } = await resolve(params);
  if (!name || !cat) notFound();
  return <>
    <section className="page-intro"><div className="container page-heading"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href={`/locations/${city}`}>{name}</Link><span>/</span><span aria-current="page">{cat.name}</span></nav><span className="eyebrow">Local category</span><h1>{cat.name} in {name}</h1></div></section>
    <section className="page-body"><div className="container"><SearchResults filters={parseSearch({ city: name, category: cat.slug })} /></div></section>
  </>;
}
