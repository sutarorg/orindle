import type { Metadata } from 'next';
import './globals.css';
import { Footer, Header } from '@/components/site';
export const metadata: Metadata = { metadataBase: new URL('https://orindle.com'), title: { default: 'ORINDLE — Buy. Sell. Simplified.', template: '%s | ORINDLE' }, description: 'Discover local classifieds and learn how to buy and sell directly with ORINDLE.', openGraph: { type: 'website', siteName: 'ORINDLE' } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en-IN"><body><a className="skip-link" href="#main">Skip to content</a><Header/><main id="main">{children}</main><Footer/></body></html>; }
