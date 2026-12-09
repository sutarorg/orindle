import type { Metadata, Viewport } from "next";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "./globals.css";
import { SITE, SITE_TAGLINE } from "@/lib/content";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.domain),
  title: {
    default: "Orindle News — AI, technology and business developments",
    template: "%s | Orindle News",
  },
  description: SITE_TAGLINE,
  applicationName: "Orindle News",
  authors: [{ name: SITE.byline }],
  openGraph: {
    siteName: SITE.siteName,
    locale: "en_US",
    type: "website",
    url: SITE.domain,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F4F4F4",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className="h-full antialiased"><body className="min-h-full">{children}</body></html>;
}
