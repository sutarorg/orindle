'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, LayoutList, MessageSquare, Plus, UserRound } from 'lucide-react';
import { ACCOUNT_MENU, countBadge } from '@/lib/account-menu';
import { signOut } from '@/app/actions/auth';

/** Desktop profile icon: accessible menu with arrow-key movement, Escape, and outside-click dismissal. */
export function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !wrapRef.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
        return;
      }
      const items = Array.from(panelRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
      const index = items.indexOf(document.activeElement as HTMLElement);
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        items[(index + step + items.length) % items.length]?.focus();
      }
      if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        (event.key === 'Home' ? items[0] : items[items.length - 1])?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    panelRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      className="profile-menu"
      ref={wrapRef}
      onBlur={(event) => {
        if (open && !wrapRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className="header-icon-button"
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((current) => !current)}
      >
        <UserRound size={20} aria-hidden="true" />
      </button>
      {open && (
        <div id={menuId} ref={panelRef} className="profile-menu-panel" role="menu" aria-label="Account">
          {ACCOUNT_MENU.map((item) => (
            <Link key={item.href} href={item.href} role="menuitem" onClick={() => setOpen(false)}>{item.label}</Link>
          ))}
          <div className="menu-separator" role="separator" />
          <form action={signOut}>
            <button type="submit" role="menuitem">Sign out</button>
          </form>
        </div>
      )}
    </div>
  );
}

/** Desktop signed-in header icons: My listings, Inquiries (real unread count only), profile menu. */
export function HeaderAccountIcons({ unread }: { unread: number }) {
  return (
    <>
      <Link className="header-icon-button" href="/my-listings" aria-label="My listings" title="My listings"><LayoutList size={20} aria-hidden="true" /></Link>
      <Link className="header-icon-button" href="/enquiries" aria-label={unread > 0 ? `Inquiries, ${unread} new` : 'Inquiries'} title="Inquiries">
        <MessageSquare size={20} aria-hidden="true" />
        {unread > 0 && <span className="count-badge" aria-hidden="true">{countBadge(unread)}</span>}
      </Link>
      <ProfileMenu />
    </>
  );
}

/** Mobile signed-in bottom app bar: five fixed destinations; Profile opens an accessible sheet. */
export function MobileAppBar({ unread }: { unread: number }) {
  const pathname = usePathname() || '/';
  const [sheetOpen, setSheetOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLButtonElement>(null);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const profileActive = ACCOUNT_MENU.some((item) => isActive(item.href));

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeSheet();
        return;
      }
      if (event.key === 'Tab') {
        const focusable = Array.from(sheetRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []);
        if (!focusable.length) return;
        const first = focusable[0]!;
        const last = focusable[focusable.length - 1]!;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    sheetRef.current?.querySelector<HTMLElement>('button')?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [sheetOpen]);

  const closeSheet = () => {
    setSheetOpen(false);
    profileRef.current?.focus();
  };

  return (
    <>
      <nav className="app-bar" aria-label="Seller navigation">
        <Link href="/my-listings" className="app-bar-item" aria-current={isActive('/my-listings') ? 'page' : undefined}>
          <LayoutList size={22} aria-hidden="true" /><span>Listings</span>
        </Link>
        <Link href="/enquiries" className="app-bar-item" aria-current={isActive('/enquiries') ? 'page' : undefined} aria-label={unread > 0 ? `Inquiries, ${unread} new` : 'Inquiries'}>
          <span className="app-bar-icon-wrap"><MessageSquare size={22} aria-hidden="true" />{unread > 0 && <span className="count-badge" aria-hidden="true">{countBadge(unread)}</span>}</span>
          <span>Inquiries</span>
        </Link>
        <Link href="/post-ad" className="app-bar-post" aria-label="Post an ad"><Plus size={26} aria-hidden="true" /></Link>
        <Link href="/favourites" className="app-bar-item" aria-current={isActive('/favourites') ? 'page' : undefined}>
          <Heart size={22} aria-hidden="true" /><span>Favourites</span>
        </Link>
        <button ref={profileRef} type="button" className="app-bar-item" aria-haspopup="dialog" aria-expanded={sheetOpen} aria-current={profileActive ? 'page' : undefined} onClick={() => setSheetOpen(true)}>
          <UserRound size={22} aria-hidden="true" /><span>Profile</span>
        </button>
      </nav>
      {sheetOpen && (
        <>
          <div className="app-sheet-backdrop" onClick={closeSheet} aria-hidden="true" />
          <div ref={sheetRef} className="app-sheet" role="dialog" aria-modal="true" aria-label="Account">
            <div className="app-sheet-head">
              <strong>Account</strong>
              <button type="button" className="header-icon-button dark" aria-label="Close account menu" onClick={closeSheet}>×</button>
            </div>
            <nav className="app-sheet-links scroll-region" aria-label="Account" tabIndex={0}>
              {ACCOUNT_MENU.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setSheetOpen(false)} aria-current={isActive(item.href) ? 'page' : undefined}>{item.label}</Link>
              ))}
            </nav>
            <form action={signOut} className="app-sheet-signout">
              <button type="submit" className="button button-outline">Sign out</button>
            </form>
          </div>
        </>
      )}
    </>
  );
}
