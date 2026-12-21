import type { Metadata } from 'next';
import './globals.css';
import './auth.css';
import { SiteChrome, SiteFooter } from '@/components/site-chrome';
export const metadata: Metadata = { metadataBase: new URL('https://orindle.com'), title: { default: 'ORINDLE — Buy. Sell. Simplified.', template: '%s | ORINDLE' }, description: 'Discover local classifieds and learn how to buy and sell directly with ORINDLE.', openGraph: { type: 'website', siteName: 'ORINDLE' } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en-IN"><body><a className="skip-link" href="#main">Skip to content</a><SiteChrome/><main id="main">{children}</main><SiteFooter/></body></html>; }
