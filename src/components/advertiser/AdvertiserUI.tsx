import Link from 'next/link';
import type { ReactNode } from 'react';
export function Heading({title,description}:{title:string;description:string}) {return <div className="admin-page-head"><div><p className="admin-eyebrow">ORINDLE / ADVERTISER</p><h1 className="admin-heading">{title}</h1><p className="admin-description">{description}</p></div></div>}
export function Card({title,subtitle,children}:{title:string;subtitle?:string;children:ReactNode}) {return <section className="admin-card"><h2 className="admin-section-title">{title}</h2>{subtitle&&<p className="admin-subtitle">{subtitle}</p>}{children}</section>}
export function Empty({title,body}:{title:string;body:string}) {return <div className="admin-empty"><strong>{title}</strong><p>{body}</p></div>}
export function Metrics(){return <div className="admin-metrics">{[['Served impressions','First-party ledger'],['Viewable impressions','First-party ledger'],['Clicks','First-party ledger'],['CTR','First-party ledger']].map(([label,source])=><div className="admin-card admin-metric" key={label}><span className="admin-metric-label">{label}</span><strong>—</strong><small>{source} · Not connected</small></div>)}</div>}
export function OnboardingLink(){return <Link href="/advertiser/onboarding" className="admin-button">How to get started →</Link>}
