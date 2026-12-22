'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';

export function MobileMenu({ postAdHref, signedIn = false }: { postAdHref: string; signedIn?: boolean }) {
  const menuRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const closeOnOutsidePointer = (event: PointerEvent) => {
      const menu = menuRef.current;
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) {
        menu.open = false;
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      const menu = menuRef.current;
      if (event.key === 'Escape' && menu?.open) {
        menu.open = false;
        menu.querySelector('summary')?.focus();
      }
    };

    document.addEventListener('pointerdown', closeOnOutsidePointer);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  const closeMenu = () => {
    if (menuRef.current) menuRef.current.open = false;
  };

  return (
    <details className="mobile-menu" ref={menuRef}>
      <summary aria-label="Open marketplace menu"><span className="menu-lines" /></summary>
      <nav aria-label="Marketplace navigation">
        <form action="/search" role="search" className="mobile-header-search">
          <label className="sr-only" htmlFor="mobile-header-search">Search ads</label>
          <input id="mobile-header-search" name="q" placeholder="Search ads" />
          <button type="submit" aria-label="Submit search"><Search size={17} /></button>
        </form>
        <Link href="/categories" onClick={closeMenu}>Categories</Link>
        <Link href="/pricing" onClick={closeMenu}>Pricing</Link>
        <Link href="/how-it-works" onClick={closeMenu}>How it works</Link>
        <Link href="/contact" onClick={closeMenu}>Contact</Link>
        <Link href={signedIn ? '/my-listings' : '/login'} onClick={closeMenu}>{signedIn ? 'My account' : 'Login'}</Link>
        <Link href={postAdHref} onClick={closeMenu}>Post an Ad</Link>
      </nav>
    </details>
  );
}
