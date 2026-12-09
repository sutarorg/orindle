"use client";

import Link from "next/link";
import BrandMark from "@/components/brand/BrandMark";
import { useEffect, useRef, useState } from "react";
import { PRIMARY_NAV, FOOTER_COMPANY_LINKS } from "@/lib/content";

const MENU_EXTRA: { href: string; label: string }[] = [
  { href: "/news", label: "Latest News" },
  { href: "/search", label: "Search" },
  { href: "/advertise", label: "Advertise" },
  { href: "/login", label: "Advertiser login" },
  { href: "/signup", label: "Create advertiser account" },
];

/**
 * Mobile navigation drawer: accessible dialog with focus management,
 * Escape/overlay close, scroll lock and route-change close.
 */
export default function MobileNav() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";

    const panel = panelRef.current;
    const focusable = panel?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled])',
    );
    focusable?.[0]?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const nodes = panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (!nodes || nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    // Close on browser back/forward navigation (external system events).
    function onPopState() {
      setOpen(false);
    }
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("popstate", onPopState);
      document.body.style.overflow = "";
      restoreRef.current?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="flex h-11 w-11 items-center justify-center rounded-[5px] border border-line bg-surface text-ink transition-colors hover:bg-page lg:hidden"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        <svg
          aria-hidden="true"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          {open ? (
            <>
              <path d="M4 4l12 12" />
              <path d="M16 4L4 16" />
            </>
          ) : (
            <>
              <path d="M3 5.5h14" />
              <path d="M3 10h14" />
              <path d="M3 14.5h14" />
            </>
          )}
        </svg>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
          <div
            ref={panelRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="absolute right-0 top-0 flex h-full w-[86%] max-w-[320px] flex-col overflow-y-auto border-l border-line bg-surface shadow-lg"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <span className="flex items-center gap-1.5 text-sm font-semibold tracking-tight">
                <BrandMark /> <span>Orindle <span className="text-accent">News</span></span>
              </span>
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-[5px] border border-line"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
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
                  <path d="M4 4l12 12" />
                  <path d="M16 4L4 16" />
                </svg>
              </button>
            </div>

            <nav aria-label="Primary" className="px-2 py-2">
              {PRIMARY_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-[5px] px-3 py-3 text-[15px] font-medium text-ink hover:bg-page"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="border-t border-line px-2 py-2">
              {MENU_EXTRA.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-[5px] px-3 py-3 text-[15px] font-medium text-ink hover:bg-page"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="mt-auto border-t border-line px-5 py-4">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.07em] text-ink-muted">
                Company &amp; legal
              </p>
              <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                {FOOTER_COMPANY_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="text-[13px] text-ink-secondary hover:text-accent"
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
