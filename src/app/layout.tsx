import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { SITE, SITE_TAGLINE } from "@/lib/content";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en" className={`${poppins.variable} h-full antialiased`}><body className="min-h-full">{children}</body></html>;
}
