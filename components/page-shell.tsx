export function PageShell({ eyebrow, title, description, children, narrow = false }: { eyebrow?: string; title: string; description?: React.ReactNode; children: React.ReactNode; narrow?: boolean }) {
  return <>
    <section className="page-intro account-intro"><div className="container page-heading">{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h1>{title}</h1>{description && <p>{description}</p>}</div></section>
    <section className="page-body"><div className={`container ${narrow ? 'narrow' : ''}`}>{children}</div></section>
  </>;
}

/**
 * Shared workspace shell for account routes.
 * Uses a concise, task-oriented header band (never a repeated account-navigation row or oversized hero banner);
 * account navigation remains in the desktop header/profile menu and mobile bottom bar.
 */
export function AccountShell({
  title,
  description,
  meta,
  action,
  children,
  className = '',
}: {
  current?: string;
  title: string;
  description?: React.ReactNode;
  meta?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`account-workspace ${className}`.trim()}>
      <header className="account-header-band">
        <div className="container account-header-inner">
          <div className="account-header-copy">
            <span className="account-kicker">Your account</span>
            <h1 className="account-title">{title}</h1>
            {description && <p className="account-description">{description}</p>}
            {meta && <div className="account-header-meta">{meta}</div>}
          </div>
          {action && <div className="account-header-action">{action}</div>}
        </div>
      </header>
      <div className="container account-body">{children}</div>
    </div>
  );
}

export function Empty({ title, icon, children }: { title: string; icon?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="content-panel state-panel">
      {icon && <span className="empty-icon" aria-hidden="true">{icon}</span>}
      <h2>{title}</h2>
      {children}
    </div>
  );
}
