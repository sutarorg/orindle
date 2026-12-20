import Link from 'next/link';
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { Brand } from '@/components/site';

export function AuthFrame({ title, description, children, footer, eyebrow = 'Your ORINDLE account' }: { title: string; description: string; children: React.ReactNode; footer?: React.ReactNode; eyebrow?: string }) {
  return <section className="auth-page">
    <div className="auth-top container"><Brand /><Link className="auth-home-link" href="/"><ArrowLeft size={16} aria-hidden="true"/> Back to ORINDLE</Link></div>
    <div className="auth-content-wrap">
      <div className="auth-card">
        <div className="auth-heading"><span className="auth-eyebrow"><ShieldCheck size={15} aria-hidden="true" />{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>
        <div className="auth-preview-note"><strong>Authentication is not connected yet.</strong><span>This frontend preview will not create an account, send an email, sign you in, or change a password.</span></div>
        {children}
        {footer && <div className="auth-card-footer">{footer}</div>}
      </div>
    </div>
    <p className="auth-privacy-note"><ShieldCheck size={15} aria-hidden="true"/> Never share a password or verification code with anyone.</p>
  </section>;
}

export function AuthSimpleState({ title, description, children, eyebrow = 'Account access' }: { title: string; description: string; children?: React.ReactNode; eyebrow?: string }) {
  return <AuthFrame title={title} description={description} eyebrow={eyebrow}>
    <div className="auth-state-panel" role="region" aria-label="Account access status">{children}</div>
  </AuthFrame>;
}

export function AuthLinks({ primary, primaryHref, secondary, secondaryHref }: { primary: string; primaryHref: string; secondary?: string; secondaryHref?: string }) {
  return <div className="auth-link-stack"><Link className="auth-text-link" href={primaryHref}>{primary}<ArrowRight size={15} aria-hidden="true"/></Link>{secondary && secondaryHref && <Link className="auth-secondary-link" href={secondaryHref}>{secondary}</Link>}</div>;
}
