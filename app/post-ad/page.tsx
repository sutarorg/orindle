import type { Metadata } from 'next';
import { PageShell } from '@/components/page-shell';
import { ListingForm } from '@/components/listing-form';
import { requireViewer } from '@/lib/server/session';
import { activeCategories } from '@/lib/server/listings';

export const metadata: Metadata = { title: 'Post an ad', robots: { index: false, follow: false } };
export default async function PostAdPage() {
  await requireViewer('/post-ad');
  return <PageShell narrow eyebrow="Sell on ORINDLE" title="Post an ad" description="Save a draft, add up to five photos, preview it, then submit it for review.">
    <ListingForm categories={await activeCategories()} />
  </PageShell>;
}
