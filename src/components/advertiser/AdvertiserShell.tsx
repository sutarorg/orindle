'use client';
import Link from 'next/link';
import BrandMark from '@/components/brand/BrandMark';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';
import { advertiserNav } from './navigation';

function Navigation({ close }: { close?: () => void }) {
  const path = usePathname();
  return <nav aria-label="Advertiser sections" className="admin-nav">{advertiserNav.map(item => <Link key={item.key} href={item.href} onClick={close} aria-current={path === item.href ? 'page' : undefined} className={path === item.href ? 'active' : ''}><span aria-hidden="true" className="admin-icon">{item.icon}</span>{item.label}</Link>)}</nav>;
}
export default function AdvertiserShell({children}: {children:React.ReactNode}) {
 const dialog = useRef<HTMLDialogElement>(null);
 return <div className="admin-shell advertiser-shell"><a className="skip-link" href="#advertiser-main">Skip to content</a><aside className="admin-sidebar advertiser-sidebar"><Link href="/advertiser" className="admin-brand"><BrandMark />Orindle <span>Advertiser</span></Link><p className="admin-nav-label">YOUR WORKSPACE</p><Navigation/><div className="admin-side-bottom"><span>NEED A HAND?</span><Link href="/contact">Contact Orindle →</Link><Link href="/">← Visit Orindle News</Link></div></aside><div className="admin-area"><header className="admin-top"><Link href="/advertiser" className="admin-brand admin-mobile-brand"><BrandMark />Orindle <span>Advertiser</span></Link><span className="admin-top-caption">Advertiser workspace</span><span className="advertiser-top-label">Orindle News</span><button className="admin-menu" aria-label="Open advertiser menu" onClick={()=>dialog.current?.showModal()}>☰</button></header><div className="admin-notice"><strong>Account access is not connected.</strong> This frontend is publicly accessible; do not enter private information. Secure sign-in and account data are coming in the backend stage.</div><main id="advertiser-main" tabIndex={-1} className="admin-main advertiser-main">{children}</main></div><dialog ref={dialog} className="admin-dialog" aria-label="Advertiser menu"><div className="admin-dialog-head"><span className="admin-brand"><BrandMark />Orindle <span>Advertiser</span></span><button aria-label="Close advertiser menu" onClick={()=>dialog.current?.close()}>×</button></div><Navigation close={()=>dialog.current?.close()}/><Link className="admin-dialog-link" href="/contact" onClick={()=>dialog.current?.close()}>Contact Orindle →</Link></dialog></div>;
}
