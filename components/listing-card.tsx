import Link from 'next/link';
import { MapPin, ImageOff } from 'lucide-react';
import { formatINR } from '@/lib/billing/money';
import type { ListingCard as Card } from '@/lib/server/listings';

export function priceLabel(l: { price_type: string; price_paise: string | null }) {
  if (l.price_type === 'on_request' || l.price_paise === null) return 'Price on request';
  if (l.price_paise === '0') return 'Free';
  return `${formatINR({ amountMinor: BigInt(l.price_paise), currency: 'INR' }).replace(/\.00$/, '')}${l.price_type === 'negotiable' ? ' · negotiable' : ''}`;
}

export function ListingCards({ items }: { items: Card[] }) {
  return <ul className="card-grid">{items.map((l) => <li key={`${l.id}-${l.sponsored ? 's' : 'o'}`}>
    <Link className="listing-card" href={`/listing/${l.slug}`}>
      <span className="listing-card-photo">
        {l.image_id ? <img src={`/media/${l.image_id}?thumb=1`} alt="" loading="lazy" width={480} height={360} /> : <ImageOff size={28} aria-hidden="true" />}
        {l.sponsored && <span className="sponsored-badge">Sponsored</span>}
      </span>
      <span className="listing-card-body">
        <strong className="listing-card-price">{priceLabel(l)}</strong>
        <span className="listing-card-title">{l.title}</span>
        <span className="listing-card-meta"><MapPin size={13} aria-hidden="true" /> {[l.city, l.state].filter(Boolean).join(', ')}{l.condition ? ` · ${l.condition === 'new' ? 'New' : 'Used'}` : ''}</span>
      </span>
    </Link>
  </li>)}</ul>;
}
