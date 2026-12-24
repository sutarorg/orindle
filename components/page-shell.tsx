export function PageShell({ eyebrow, title, description, children, narrow = false }: { eyebrow?: string; title: string; description?: React.ReactNode; children: React.ReactNode; narrow?: boolean }) {
  return <>
    <section className="page-intro account-intro"><div className="container page-heading">{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h1>{title}</h1>{description && <p>{description}</p>}</div></section>
    <section className="page-body"><div className={`container ${narrow ? 'narrow' : ''}`}>{children}</div></section>
  </>;
}

/** Account pages render inside the shared PageShell. Navigation lives in the header/profile menu and the mobile bottom bar, never as a repeated row. */
export function AccountShell({ title, description, children }: { current?: string; title: string; description?: string; children: React.ReactNode }) {
  return <PageShell eyebrow="Your account" title={title} description={description}>
    {children}
  </PageShell>;
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return <div className="content-panel state-panel"><h2>{title}</h2>{children}</div>;
}
