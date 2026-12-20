'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Activity, Bell, CreditCard, Headset, Heart, LayoutDashboard, Menu, MessageSquare, Settings, UserRound, X, BadgeCheck, ChevronRight, CircleHelp } from 'lucide-react';

const links = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/listings', label: 'My listings', icon: BadgeCheck },
  { href: '/dashboard/favourites', label: 'Favourites', icon: Heart },
  { href: '/dashboard/enquiries', label: 'Enquiries', icon: MessageSquare },
  { href: '/dashboard/analytics', label: 'Analytics', icon: Activity },
  { href: '/dashboard/subscription', label: 'Subscription', icon: CreditCard },
  { href: '/dashboard/billing', label: 'Billing history', icon: CreditCard },
  { href: '/dashboard/profile', label: 'Profile', icon: UserRound },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
  { href: '/dashboard/notifications', label: 'Notifications', icon: Bell },
  { href: '/dashboard/support', label: 'Support', icon: Headset },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/dashboard';
  const [open, setOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) sidebarRef.current?.querySelector<HTMLElement>('a')?.focus();
    else if (wasOpen.current) menuRef.current?.focus();
    wasOpen.current = open;
  }, [open]);
  const closeMenu = () => setOpen(false);
  return <div className="dashboard-shell">
    <aside id="dashboard-navigation" ref={sidebarRef} onKeyDown={e => { if (e.key === 'Escape') closeMenu(); }} className={`dashboard-sidebar ${open ? 'is-open' : ''}`} aria-label="Account navigation">
      <div className="dashboard-brand-row"><Link className="dashboard-brand" href="/dashboard"><span className="brand-mark" aria-hidden="true"><span /></span>ORINDLE</Link><button className="dashboard-close" aria-label="Close account navigation" onClick={closeMenu}><X size={20}/></button></div>
      <p className="dashboard-nav-caption">YOUR WORKSPACE</p>
      <nav aria-label="Dashboard">
        {links.map(({href,label,icon:Icon}) => {
          const active = pathname === href || (href === '/dashboard/listings' && pathname.startsWith('/dashboard/listings/'));
          return <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={`dashboard-nav-link ${active ? 'active' : ''}`} onClick={closeMenu}><Icon size={18} aria-hidden="true"/><span>{label}</span></Link>;
        })}
      </nav>
      <div className="dashboard-sidebar-bottom"><div className="dashboard-help-card"><CircleHelp size={19}/><strong>Need a hand?</strong><span>Support options are limited in this preview.</span><Link href="/dashboard/support">View support <ChevronRight size={14}/></Link></div><Link href="/" className="dashboard-back-link">← Back to marketplace</Link></div>
    </aside>
    {open && <button className="dashboard-scrim" aria-label="Close navigation" onClick={closeMenu} />}
    <div className="dashboard-main-column">
      <header className="dashboard-topbar"><button ref={menuRef} className="dashboard-menu" aria-label="Open account navigation" aria-controls="dashboard-navigation" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={22}/></button><div className="dashboard-breadcrumb">Account <span>/</span> <strong>{links.find(x => x.href === pathname)?.label ?? (pathname.includes('/new') ? 'New listing' : pathname.includes('/edit') ? 'Edit listing' : 'Workspace')}</strong></div><div className="dashboard-top-actions"><span className="preview-chip"><span/>Preview only</span><Link className="dashboard-top-icon" href="/dashboard/notifications" aria-label="Notifications"><Bell size={18}/></Link><Link className="dashboard-avatar" href="/dashboard/profile" aria-label="Profile settings">?</Link></div></header>
      <div className="dashboard-content">{children}</div>
    </div>
  </div>;
}

const unavailableIcons = { default: LayoutDashboard, heart: Heart, messages: MessageSquare, analytics: Activity, billing: CreditCard, profile: UserRound, settings: Settings, notifications: Bell, support: Headset } as const;
export function DashboardUnavailable({ title, description, iconName = 'default', actionHref, actionLabel }: { title: string; description: string; iconName?: keyof typeof unavailableIcons; actionHref?: string; actionLabel?: string }) {
  const Icon = unavailableIcons[iconName];
  return <section className="dashboard-empty" aria-labelledby="empty-title"><span className="dashboard-empty-icon"><Icon size={24}/></span><h2 id="empty-title">{title}</h2><p>{description}</p><p className="dashboard-empty-note">No account data is connected in this frontend preview. This is an unavailable state, not confirmation that your account has no records.</p>{actionHref && actionLabel && <Link className="button button-outline" href={actionHref}>{actionLabel}</Link>}</section>;
}

export function DashboardPage({ title, eyebrow, description, children, action }: { title: string; eyebrow?: string; description?: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return <div className="dashboard-page"><div className="dashboard-page-heading"><div><p className="dashboard-eyebrow">{eyebrow ?? 'ACCOUNT WORKSPACE'}</p><h1>{title}</h1>{description && <p className="dashboard-page-description">{description}</p>}</div>{action && <div className="dashboard-heading-action">{action}</div>}</div>{children}</div>;
}
