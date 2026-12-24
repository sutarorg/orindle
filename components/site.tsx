import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Check, Search, ShieldCheck, Tag, Leaf, Smartphone, Camera } from 'lucide-react';
import { listingEmptyStatus, pricing } from '@/lib/marketplace';
import { withReturnPath } from '@/lib/auth';
import { MobileMenu } from '@/components/mobile-menu';
import { HeaderAccountIcons, MobileAppBar } from '@/components/account-navigation';

export function Brand({ light = false }: { light?: boolean }) {
  return <Link className={`brand ${light ? 'brand-light' : ''}`} href="/" aria-label="ORINDLE home"><Image className="brand-mark" src="/brand-logo.png" alt="" aria-hidden="true" width={34} height={34} priority /><span>ORINDLE</span></Link>;
}
export function Header({ signedIn = false, unread = 0 }: { signedIn?: boolean; unread?: number }) {
  const postAdHref = signedIn ? '/post-ad' : withReturnPath('/register', '/post-ad');
  return <header className="site-header"><div className="header-inner container">
    <Brand light />
    <nav className="desktop-nav" aria-label="Main navigation"><Link href="/categories">Categories</Link></nav>
    <form className="header-search" action="/search" role="search"><label className="sr-only" htmlFor="header-search-query">Search ads</label><Search size={16} aria-hidden="true"/><input id="header-search-query" name="q" placeholder="Search ads"/><button type="submit" aria-label="Submit search"><ArrowRight size={16}/></button></form>
    <div className="header-actions">{signedIn ? <HeaderAccountIcons unread={unread} /> : <Link className="header-link" href="/login">Login</Link>}<Link className="button button-lime button-small" href={postAdHref}><Tag size={16} aria-hidden="true"/> Post an Ad</Link></div>
    <Link className="button button-lime button-small mobile-post-ad" href={postAdHref}><Tag size={15} aria-hidden="true"/> Post an Ad</Link>
    <MobileMenu postAdHref={postAdHref} signedIn={signedIn} />
  </div>{signedIn && <MobileAppBar unread={unread} />}</header>;
}
export function Footer({ legal = {} }: { legal?: { name?: string; address?: string } }) {
  return <footer className="site-footer"><div className="container footer-top"><div className="footer-brand"><Brand/><p>A local marketplace for discovering and selling things nearby.</p><span className="footer-line">Buy. Sell. Simplified.</span></div><div><h2>Explore</h2><Link href="/categories">Categories</Link><Link href="/search">Search listings</Link><Link href="/pricing">Pricing</Link><Link href="/how-it-works">How it works</Link></div><div><h2>Learn</h2><Link href="/guides">Guides</Link><Link href="/safety-tips">Safety tips</Link><Link href="/help">Help centre</Link><Link href="/about">About ORINDLE</Link></div><div><h2>Contact & policies</h2><Link href="/contact">Contact support</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/cookies">Cookies</Link><Link href="/refund-policy">Refunds</Link><Link href="/prohibited-items">Prohibited items</Link><Link href="/community-guidelines">Community guidelines</Link><Link href="/grievance">Grievance</Link></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} ORINDLE{legal.name ? ` · Operated by ${legal.name}${legal.address ? `, ${legal.address}` : ''}` : ''}</span><span>Direct buyer–seller transactions. No commission on completed sales.</span><div><Link href="/help">Help centre</Link></div></div></footer>;
}
export function ListingEmpty({ compact = false }: { compact?: boolean }) {
  return <div className={`empty-state ${compact ? 'empty-compact' : ''}`}><span className="empty-icon"><Search size={22}/></span><h3>No listings to show yet</h3><p>{listingEmptyStatus}</p>{!compact && <Link className="text-link" href="/categories">Explore categories <ArrowRight size={16}/></Link>}</div>;
}
export function TrustNote({ children }: { children: React.ReactNode }) { return <div className="trust-note"><ShieldCheck size={17}/><span>{children}</span></div>; }
export function SellerPlansBanner() {
  return <section className="plans-banner" aria-labelledby="seller-plans-title">
    <div className="plans-intro">
      <span className="eyebrow">Plans for sellers</span>
      <h2 id="seller-plans-title">Clear plans. Room to grow.</h2>
      <p>Start with Free or compare Premium. Buyers browse and contact sellers for free, and ORINDLE charges no commission on completed sales.</p>
      <Link className="button button-lime" href="/pricing">Compare all plan details <ArrowRight size={16}/></Link>
    </div>
    <div className="plans-choices" aria-label="Seller plan summaries">{pricing.map((plan) => <article className={`seller-plan-card ${plan.emphasis ? 'seller-plan-featured' : ''}`} key={plan.name}>
      <div className="seller-plan-heading"><h3 className="seller-plan-name">{plan.name}</h3>{plan.emphasis && <span className="seller-plan-badge">Higher limit</span>}</div>
      <p className="seller-plan-price"><strong>{plan.price}</strong><span>{plan.cadence === 'forever' ? 'forever' : '/ month'}</span></p>
      <ul className="seller-plan-benefits">{plan.benefits.slice(0, 2).map((benefit) => <li key={benefit}><Check size={15} aria-hidden="true"/><span>{benefit}</span></li>)}</ul>
      <Link className={`button button-small ${plan.emphasis ? 'button-lime' : 'button-outline'}`} href="/pricing">See plan details <ArrowRight size={14}/></Link>
    </article>)}</div>
  </section>;
}
export function HeroArtwork() { return <div className="hero-art"><Image src="/marketplace-hero-v2.webp" alt="A scooter, green car, armchair, plant, laptop, phone, camera, backpack and headphones arranged together" fill priority sizes="(max-width: 760px) 100vw, 56vw"/></div>; }
export function SellerBanner() { return <section className="seller-banner"><div className="seller-copy"><span className="eyebrow">For sellers</span><h2>Make space for what’s next.</h2><p>Post an ad with photos. Listings are reviewed before they go live.</p><Link className="button button-lime" href="/post-ad">Start selling <ArrowRight size={16}/></Link></div><div className="seller-phone" aria-hidden="true"><div className="phone-frame"><div className="phone-notch"/><div className="phone-screen"><div className="phone-brand"><span className="phone-brand-mark">O</span><strong>ORINDLE</strong></div><div className="phone-photo"><Camera size={22}/><span>Add a photo</span></div><div className="phone-placeholder">Add your item title</div><div className="phone-placeholder short">Add a few details</div><div className="phone-cta">Create your ad</div></div></div></div><div className="seller-aside"><div><span className="mini-icon"><Tag size={19}/></span><p>Up to five photos per ad</p></div><div><span className="mini-icon"><Leaf size={19}/></span><p>Free plan available</p></div><div><span className="mini-icon"><Smartphone size={19}/></span><p>Contact buyers directly</p></div></div></section>; }
