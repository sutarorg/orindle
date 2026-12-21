import type { Metadata } from 'next';
import { PostAdWizard } from '@/components/post-ad-wizard';

export const metadata: Metadata = {
  title: 'Post an Ad',
  description: 'Prepare an advertisement using ORINDLE’s local-only posting preview.',
  robots: { index: false, follow: false },
};

export default function PostAdPage() {
  return <section className="page-body post-ad-body"><div className="container"><PostAdWizard/></div></section>;
}
