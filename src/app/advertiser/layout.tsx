import type { Metadata } from 'next';
import AdvertiserShell from '@/components/advertiser/AdvertiserShell';
export const metadata: Metadata = { title: 'Advertiser | Orindle', robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) { return <AdvertiserShell>{children}</AdvertiserShell>; }
