import type { Metadata } from 'next';
import Link from 'next/link';
export const metadata: Metadata = { title: 'Buy and sell near you', description: 'Search local classifieds, explore categories and learn how ORINDLE works.', alternates: { canonical: '/' } };
import { ArrowRight, ShieldCheck, UsersRound, Layers3 } from 'lucide-react';
import { CategoryGrid, SearchBox } from '@/components/category-browse';
import { HeroArtwork, SellerBanner, SellerPlansBanner } from '@/components/site';
import { RecentListings } from '@/components/recent-listings';
export default function HomePage(){return <>
  <section className="hero"><div className="container hero-inner"><div className="hero-copy"><span className="eyebrow">Your local marketplace</span><h1>Buy &amp; sell anything <em>near you.</em></h1><p>Search local classifieds and contact sellers directly, or post your own ad.</p><SearchBox/><div className="hero-trust"><span><ShieldCheck size={19}/>Direct contact</span><span><UsersRound size={19}/>Browse for free</span><span><Layers3 size={19}/>Many categories</span></div></div><HeroArtwork/></div></section>
  <section className="section section-white"><div className="container"><div className="section-heading"><div><h2>Browse categories</h2><p>Start with what you’re looking for.</p></div><Link className="text-link" href="/categories">All categories <ArrowRight size={16}/></Link></div><CategoryGrid compact/></div></section>
  <section className="section"><div className="container"><SellerBanner/></div></section>
  <section className="section section-white section-tight"><div className="container"><div className="section-heading"><div><h2>Recently added</h2><p>The newest approved listings.</p></div><Link className="text-link" href="/search">Search <ArrowRight size={16}/></Link></div><RecentListings/></div></section>
  <section className="section"><div className="container"><div className="section-heading"><div><h2>How ORINDLE works</h2><p>Simple steps for buyers and sellers.</p></div><Link className="text-link" href="/how-it-works">See how it works <ArrowRight size={16}/></Link></div><div className="steps steps-band"><article className="step"><span className="step-num">01</span><h3>Find or share</h3><p>Explore categories or post an advertisement.</p></article><article className="step"><span className="step-num">02</span><h3>Review the details</h3><p>Read the listing information and ask the seller questions.</p></article><article className="step"><span className="step-num">03</span><h3>Connect directly</h3><p>Use the contact options a seller has chosen to make available.</p></article><article className="step"><span className="step-num">04</span><h3>Arrange your transaction</h3><p>Buyer and seller agree directly. ORINDLE does not take a sale commission.</p></article></div></div></section>
  <section className="section section-white"><div className="container"><SellerPlansBanner/></div></section>
</>}
