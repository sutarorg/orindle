import Link from 'next/link';

export function PageShell({ eyebrow, title, description, children, narrow = false }: { eyebrow?: string; title: string; description?: React.ReactNode; children: React.ReactNode; narrow?: boolean }) {
  return <>
    <section className="page-intro account-intro"><div className="container page-heading">{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h1>{title}</h1>{description && <p>{description}</p>}</div></section>
    <section className="page-body"><div className={`container ${narrow ? 'narrow' : ''}`}>{children}</div></section>
  </>;
}

const ACCOUNT = [['/my-listings', 'My listings'], ['/enquiries', 'Enquiries'], ['/favourites', 'Favourites'], ['/profile', 'Profile'], ['/subscription', 'Subscription'], ['/billing', 'Billing'], ['/analytics', 'Analytics'], ['/settings', 'Settings']] as const;

export function AccountShell({ current, title, description, children }: { current: string; title: string; description?: string; children: React.ReactNode }) {
  return <PageShell eyebrow="Your account" title={title} description={description}>
    <nav className="account-nav" aria-label="Account">{ACCOUNT.map(([href, label]) => <Link key={href} href={href} aria-current={current === href ? 'page' : undefined}>{label}</Link>)}</nav>
    {children}
  </PageShell>;
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return <div className="content-panel state-panel"><h2>{title}</h2>{children}</div>;
}
