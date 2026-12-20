'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { adminPages } from '@/lib/admin-pages';
import type { AdminPageKey } from '@/lib/admin-contracts';

const navGroups: Array<{ label: string; keys: AdminPageKey[] }> = [
  { label: 'Workspace', keys: ['overview'] },
  { label: 'Marketplace', keys: ['listings', 'pending-moderation', 'reported-listings', 'removed-listings', 'users', 'categories', 'featured-listings'] },
  { label: 'Business', keys: ['subscriptions', 'payments'] },
  { label: 'Care & content', keys: ['reports', 'support', 'contact-messages', 'content', 'seo-pages'] },
  { label: 'Platform', keys: ['settings', 'audit-logs', 'system-health'] },
];

export function AdminShell({ pageKey, recordId, children }: { pageKey: AdminPageKey; recordId?: string; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const page = adminPages[pageKey];
  const heading = recordId ? `Listing ${recordId}` : page.title;
  const currentNav = recordId ? (pageKey === 'user-detail' ? adminPages.users : adminPages.listings) : page;
  const parentRoute = pageKey === 'listing-detail' ? '/admin/listings' : '/admin/users';
  const parentLabel = pageKey === 'listing-detail' ? 'All listings' : 'Users';

  return <div className="admin-app">
    <a className="admin-skip-link" href="#admin-main">Skip to admin content</a>
    <header className="admin-topbar">
      <Link href="/admin" className="admin-brand" aria-label="ORINDLE staff workspace home"><span className="admin-brand-mark" aria-hidden="true">O</span><span>ORINDLE <span>OPERATIONS</span></span></Link>
      <div className="admin-top-meta"><span className="admin-no-session"><span aria-hidden="true">●</span> Staff access unavailable</span><span className="admin-boundary-note">Frontend preview · no admin session connected</span></div>
      <button className="admin-menu-button" type="button" aria-expanded={menuOpen} aria-controls="admin-nav" onClick={() => setMenuOpen(value => !value)}>{menuOpen ? 'Close menu' : 'Menu'}</button>
    </header>
    <div className="admin-frame">
      <aside className={`admin-sidebar ${menuOpen ? 'admin-sidebar-open' : ''}`} id="admin-nav" aria-label="Admin navigation">
        <div className="admin-nav-heading">Staff workspace</div>
        {navGroups.map(group => <section className="admin-nav-group" key={group.label} aria-label={group.label}>
          <h2>{group.label}</h2>
          <nav>{group.keys.map(key => { const item = adminPages[key]; const active = key === currentNav.key || (key === 'listings' && ['pending-moderation', 'reported-listings', 'removed-listings'].includes(pageKey)); return <Link key={key} href={item.route} aria-current={active ? 'page' : undefined} className={active ? 'admin-nav-link active' : 'admin-nav-link'} onClick={() => setMenuOpen(false)}><span className="admin-nav-dot" aria-hidden="true" />{item.title}</Link>; })}</nav>
        </section>)}
        <div className="admin-nav-foot"><strong>Access boundary</strong><p>Navigation visibility is not authorization. This preview has no staff identity or live admin API.</p></div>
      </aside>
      <main className="admin-main" id="admin-main" tabIndex={-1}>
        <nav className="admin-breadcrumbs" aria-label="Breadcrumb"><ol><li><Link href="/admin">Operations</Link></li>{recordId && <li><Link href={parentRoute}>{parentLabel}</Link></li>}<li aria-current="page">{heading}</li></ol></nav>
        {children}
        <footer className="admin-footer"><span>ORINDLE · Staff operations frontend</span><span>Private workspace · noindex · no live operational data</span></footer>
      </main>
    </div>
  </div>;
}
