import type { Metadata } from 'next';
import { after } from 'next/server';
import { headers } from 'next/headers';
import './globals.css';
import './auth.css';
import './app.css';
import { SiteChrome, SiteFooter } from '@/components/site-chrome';
import { getViewer } from '@/lib/server/session';
import { env } from '@/lib/server/env';
import { maybeRunScheduledWork } from '@/lib/server/scheduled';

// Every page is rendered per request: the header depends on the session and the CSP nonce changes.
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(env().siteUrl ?? 'https://orindle.com'),
    applicationName: 'ORINDLE',
    title: { default: 'ORINDLE — Buy. Sell. Simplified.', template: '%s | ORINDLE' },
    description: 'Discover local classifieds and buy and sell directly with ORINDLE.',
    openGraph: { type: 'website', siteName: 'ORINDLE' },
    ...(env().appEnv === 'production' ? {} : { robots: { index: false, follow: false } }),
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // After the response: expiry, cleanup, email and payment reconciliation keep their
  // 5-minute cadence between the daily cron runs (free-tier cron limit), without adding latency.
  after(() => maybeRunScheduledWork());
  const viewer = await getViewer();
  const { legal, siteUrl } = env();
  const base = siteUrl ?? 'https://orindle.com';
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  // Structured data so search engines and assistants show the site name "ORINDLE".
  const websiteJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'ORINDLE',
    alternateName: 'ORINDLE — Buy. Sell. Simplified.',
    url: `${base}/`,
    inLanguage: 'en-IN',
    logo: `${base}/icons/icon-512.png`,
  });
  return <html lang="en-IN"><body><a className="skip-link" href="#main">Skip to content</a><SiteChrome signedIn={Boolean(viewer)} /><main id="main">{children}</main><SiteFooter legal={{ name: legal.name, address: legal.address }} /><script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{ __html: websiteJsonLd }} /></body></html>;
}
