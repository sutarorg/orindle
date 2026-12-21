import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Check, MapPin, Search, ShieldCheck, Tag, Leaf, Smartphone, Camera } from 'lucide-react';
import { categories, listingSourceStatus, pricing } from '@/lib/marketplace';

export function Brand({ light = false }: { light?: boolean }) {
  return <Link className={`brand ${light ? 'brand-light' : ''}`} href="/" aria-label="ORINDLE home"><span className="brand-mark" aria-hidden="true"><span /></span><span>ORINDLE</span></Link>;
}
export function Header() {
  return <header className="site-header"><div className="header-inner container"><Brand light /><nav className="desktop-nav" aria-label="Main navigation"><Link href="/categories">Browse categories</Link><Link href="/pricing">Pricing</Link><Link href="/how-it-works">How it works</Link></nav><div className="header-actions"><Link className="header-link" href="/login">Sign in</Link><button className="button button-lime button-small" disabled aria-label="Post an ad — unavailable until seller tools are connected" title="Posting will be available when seller tools are connected"><Tag size={16}/> Post an ad</button></div><details className="mobile-menu"><summary aria-label="Browse menu"><span className="menu-lines"/></summary><nav aria-label="Mobile navigation"><Link href="/categories">Browse categories</Link><Link href="/pricing">Pricing</Link><Link href="/how-it-works">How it works</Link><Link href="/contact">Contact</Link><Link href="/login">Sign in</Link><button disabled title="Posting opens after seller tools are connected">Post an ad · unavailable</button></nav></details></div></header>;
}
export function Footer() {
  return <footer className="site-footer"><div className="container footer-top"><div className="footer-brand"><Brand/><p>A local marketplace for discovering and selling things nearby.</p><span className="footer-line">Buy. Sell. Simplified.</span></div><div><h2>Explore</h2><Link href="/categories">Categories</Link><Link href="/search">Search listings</Link><Link href="/pricing">Pricing</Link><Link href="/how-it-works">How it works</Link></div><div><h2>Learn</h2><Link href="/guides">Guides</Link><Link href="/safety-tips">Safety tips</Link><Link href="/help">Help centre</Link><Link href="/about">About ORINDLE</Link></div><div><h2>Contact & policies</h2><Link href="/contact">Contact support</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/cookies">Cookies</Link><Link href="/refund-policy">Refunds</Link><Link href="/prohibited-items">Prohibited items</Link><Link href="/community-guidelines">Community guidelines</Link><Link href="/grievance">Grievance</Link><span>Website marketplace · India</span></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} ORINDLE</span><span>Direct buyer–seller transactions. No commission on completed sales.</span><div><Link href="/help">Help centre</Link></div></div></footer>;
}
export function ListingEmpty({ compact = false }: { compact?: boolean }) {
  return <div className={`empty-state ${compact ? 'empty-compact' : ''}`}><span className="empty-icon"><Search size={22}/></span><h3>No listings to show yet</h3><p>{listingSourceStatus}</p>{!compact && <Link className="text-link" href="/categories">Explore categories <ArrowRight size={16}/></Link>}</div>;
}
export function CategoryGrid({ compact = false }: { compact?: boolean }) {
  const shown = compact ? categories.slice(0, 8) : categories;
  return <div className={`category-grid ${compact ? 'category-grid-compact' : ''}`}>{shown.map(({ name, slug, image, description }) => <Link className="category-tile" href={`/categories/${slug}`} key={slug}><span className="category-image"><Image src={image} alt="" fill sizes={compact ? '(max-width: 680px) 52px, 76px' : '(max-width: 680px) 44vw, 180px'} /></span><span className="category-name">{name}</span>{!compact && <span className="category-desc">{description}</span>}</Link>)}</div>;
}
export function SearchBox({ compact = false, city = '', query = '' }: { compact?: boolean; city?: string; query?: string }) {
  return <form action="/search" className={`search-box ${compact ? 'search-box-compact' : ''}`} role="search"><label className="search-location"><MapPin size={18}/><span className="sr-only">Location</span><select name="city" defaultValue={city}><option value="">All India</option><option>Pune</option><option>Mumbai</option><option>Bengaluru</option><option>New Delhi</option><option>Hyderabad</option><option>Chennai</option></select></label><label className="search-query"><span className="sr-only">Search for an item</span><input name="q" placeholder="What are you looking for?" defaultValue={query}/></label><button className="button button-lime search-submit" type="submit"><Search size={17}/><span>Search</span></button></form>;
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
export function SellerBanner() { return <section className="seller-banner"><div className="seller-copy"><span className="eyebrow">For sellers</span><h2>Make space for what’s next.</h2><p>Share an advertisement with people nearby. Seller tools will open as ORINDLE’s marketplace features are connected.</p><button className="button button-lime" disabled title="Seller posting is not connected yet">Start selling <ArrowRight size={16}/></button></div><div className="seller-phone" aria-hidden="true"><div className="phone-frame"><div className="phone-notch"/><div className="phone-screen"><div className="phone-brand"><span className="phone-brand-mark">O</span><strong>ORINDLE</strong></div><div className="phone-photo"><Camera size={22}/><span>Add a photo</span></div><div className="phone-placeholder">Add your item title</div><div className="phone-placeholder short">Add a few details</div><div className="phone-cta">Create your ad</div></div></div></div><div className="seller-aside"><div><span className="mini-icon"><Tag size={19}/></span><p>Up to five photos per ad</p></div><div><span className="mini-icon"><Leaf size={19}/></span><p>Free plan available</p></div><div><span className="mini-icon"><Smartphone size={19}/></span><p>Contact buyers directly</p></div></div></section>; }
