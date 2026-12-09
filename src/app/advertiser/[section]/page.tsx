import { notFound } from 'next/navigation';
import AdvertiserPage from '@/components/advertiser/AdvertiserPage';
import { advertiserNav, type AdvertiserSection } from '@/components/advertiser/navigation';
const sections = [...advertiserNav.filter(item => item.key !== 'overview').map(item => item.key), 'onboarding', 'session-expired'];
export function generateStaticParams() { return sections.map(section => ({ section })); }
export default async function Page({ params }: { params: Promise<{section:string}> }) {
  const { section } = await params;
  if (!sections.includes(section)) notFound();
  return <AdvertiserPage section={section as AdvertiserSection} />;
}
