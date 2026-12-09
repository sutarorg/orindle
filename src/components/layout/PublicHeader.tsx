import Link from "next/link";
import BrandMark from "@/components/brand/BrandMark";
import { Suspense } from "react";
import DesktopNav, { DesktopNavLinks } from "./DesktopNav";
import MobileNav from "./MobileNav";

/** Site header — inside the central panel, on every public route. */
export default function PublicHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="flex h-16 items-center justify-between gap-3 px-4 md:h-[72px] md:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-1.5 text-[19px] leading-none tracking-tight md:text-[21px]"
          aria-label="Orindle News — home"
        >
          <BrandMark />
          <span className="font-bold text-ink">Orindle</span>
          <span className="font-semibold text-accent">News</span>
        </Link>

        {/*
          usePathname() (active states) only resolves at runtime under
          cacheComponents, so the nav streams inside Suspense with a
          prerender-safe fallback that renders identical markup.
        */}
        <Suspense fallback={<DesktopNavLinks />}>
          <DesktopNav />
        </Suspense>

        <div className="flex items-center gap-2">
          <Link
            href="/search"
            className="flex h-11 w-11 items-center justify-center rounded-[5px] border border-line bg-surface text-ink transition-colors hover:bg-page"
            aria-label="Search Orindle News"
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <circle cx="9" cy="9" r="5.5" />
              <path d="M13.5 13.5L17 17" />
            </svg>
          </Link>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
