import Link from 'next/link';

export type SystemState = {
  eyebrow: string;
  title: string;
  description: string;
  detail: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
};

export function SystemStatePage({ state, code }: { state: SystemState; code?: string }) {
  return <section className="page-intro system-state-intro"><div className="container page-heading"><span className="eyebrow">{state.eyebrow}{code ? ` · ${code}` : ''}</span><h1>{state.title}</h1><p>{state.description}</p><div className="content-panel state-panel system-state-panel"><h2>What you can do</h2><p className="muted">{state.detail}</p><div className="page-heading-actions">{state.primary && <Link className="button button-lime" href={state.primary.href}>{state.primary.label}</Link>}{state.secondary && <Link className="button button-outline" href={state.secondary.href}>{state.secondary.label}</Link>}</div></div></div></section>;
}
