import Link from "next/link";
import BrandMark from "@/components/brand/BrandMark";
import {
  CATEGORIES,
  FOOTER_COMPANY_LINKS,
  FOOTER_LEGAL_LINKS,
  SITE,
  SITE_TAGLINE,
} from "@/lib/content";
import { copyrightYear } from "@/lib/year";

/**
 * Dark footer — entirely within the central panel.
 * Links only to real, working routes; social icons omitted until real accounts exist.
 */
export default async function PublicFooter() {
  const year = await copyrightYear();
  return (
    <footer className="mt-16 bg-footer text-white">
      <div className="grid gap-10 px-6 py-12 md:grid-cols-3 md:gap-8 md:py-14">
        <div>
          <p className="flex items-center gap-1.5 text-lg font-bold tracking-tight">
            <BrandMark inverted /> <span>Orindle <span className="font-medium text-[#9db8ef]">News</span></span>
          </p>
          <p className="mt-3 max-w-[36ch] text-sm leading-relaxed text-[#A3A3A3]">
            {SITE_TAGLINE}
          </p>
          <p className="mt-4 text-xs text-[#737373]">
            © {year} Orindle. All rights reserved.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs">
            <Link
              href="/rss.xml"
              className="text-[#A3A3A3] underline-offset-4 hover:text-white hover:underline"
            >
              RSS feed
            </Link>
            <Link
              href="/contact"
              className="text-[#A3A3A3] underline-offset-4 hover:text-white hover:underline"
            >
              Contact
            </Link>
          </div>
        </div>

        <nav aria-label="Categories">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#737373]">
            Categories
          </p>
          <ul className="mt-3 space-y-2.5">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/category/${c.slug}`}
                  className="text-sm text-[#A3A3A3] underline-offset-4 hover:text-white hover:underline"
                >
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/news"
                className="text-sm text-[#A3A3A3] underline-offset-4 hover:text-white hover:underline"
              >
                Latest News
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <nav aria-label="Company">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#737373]">
              Company
            </p>
            <ul className="mt-3 space-y-2.5">
              {FOOTER_COMPANY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-[#A3A3A3] underline-offset-4 hover:text-white hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Legal" className="mt-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#737373]">
              Legal
            </p>
            <ul className="mt-3 space-y-2.5">
              {FOOTER_LEGAL_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-[#A3A3A3] underline-offset-4 hover:text-white hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="mt-6 text-xs text-[#737373]">
            Editorial enquiries:{" "}
            <a
              href={`mailto:${SITE.contactEmailPublic}`}
              className="text-[#A3A3A3] underline-offset-4 hover:text-white hover:underline"
            >
              {SITE.contactEmailPublic}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
