'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AlertCircle, CheckCircle2, Heart, HeartOff, ImageOff, MapPin, Search } from 'lucide-react';
import { setFavourite } from '@/app/actions/account';
import { priceLabel } from '@/components/listing-card';

export type SerializedFavourite = {
  listing_id: string;
  title: string;
  slug: string | null;
  available: boolean;
  price_type: string | null;
  price_paise: string | null;
  condition: string | null;
  city: string | null;
  state: string | null;
  category_name: string | null;
  image_id: string | null;
  saved_at: string | null;
};

function formatSavedDate(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
}

export function FavouritesGrid({ initialItems }: { initialItems: SerializedFavourite[] }) {
  const [items, setItems] = useState<SerializedFavourite[]>(initialItems);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  function handleRemove(item: SerializedFavourite) {
    setFeedback(null);
    setRemovingId(item.listing_id);
    startTransition(async () => {
      const formData = new FormData();
      formData.set('listing', item.listing_id);
      formData.set('on', 'false');
      const result = await setFavourite({}, formData);
      setRemovingId(null);
      if (!result.ok) {
        setFeedback({ kind: 'err', text: result.message ?? 'Could not remove this listing from favourites.' });
      } else {
        setItems((prev) => prev.filter((i) => i.listing_id !== item.listing_id));
        setFeedback({ kind: 'ok', text: result.message ?? 'Removed from favourites.' });
      }
    });
  }

  return (
    <div style={{ display: 'grid', gap: 16, minWidth: 0 }}>
      {feedback && (
        <div
          role={feedback.kind === 'err' ? 'alert' : 'status'}
          className={`acct-alert ${feedback.kind === 'err' ? 'acct-alert-danger' : 'acct-alert-success'}`}
        >
          {feedback.kind === 'err' ? <AlertCircle size={16} aria-hidden="true" /> : <CheckCircle2 size={16} aria-hidden="true" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {items.length === 0 ? (
        <section className="acct-card" style={{ textAlign: 'center', padding: '40px 22px' }}>
          <div className="empty-icon" style={{ margin: '0 auto 12px' }} aria-hidden="true">
            <Heart size={22} />
          </div>
          <h2 className="acct-card-title" style={{ fontSize: 20 }}>Nothing saved yet</h2>
          <p className="acct-card-desc" style={{ maxWidth: '46ch', margin: '8px auto 18px' }}>
            Tap the heart icon on any listing while browsing ORINDLE to save it here and find it quickly later.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
            <Link className="acct-btn acct-btn-primary" href="/search">
              <Search size={16} aria-hidden="true" /> Browse listings
            </Link>
            <Link className="acct-btn acct-btn-outline" href="/categories">
              Explore categories
            </Link>
          </div>
        </section>
      ) : (
        <ul className="favourites-grid" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {items.map((item) => {
            const isRemoving = pending && removingId === item.listing_id;
            const savedDate = formatSavedDate(item.saved_at);
            const locationText = [item.city, item.state].filter(Boolean).join(', ');

            if (!item.available || !item.slug || !item.price_type) {
              return (
                <li key={item.listing_id} className="favourite-card favourite-card-unavailable">
                  <div className="favourite-cover">
                    <div className="favourite-cover-empty">
                      <ImageOff size={26} aria-hidden="true" />
                      <span>No longer available</span>
                    </div>
                  </div>
                  <div className="favourite-body">
                    <div>
                      <span className="acct-badge acct-badge-neutral">Unavailable</span>
                    </div>
                    <h2 className="favourite-title">Unavailable listing</h2>
                    <p className="acct-card-desc" style={{ margin: 0 }}>
                      This saved listing is no longer public on ORINDLE.
                    </p>
                    {savedDate && <div className="favourite-meta"><span>Saved {savedDate}</span></div>}
                    <div className="favourite-footer">
                      <span style={{ fontSize: 12.5, color: 'var(--text-600)' }}>Not linked</span>
                      <button
                        type="button"
                        disabled={pending}
                        className="acct-btn acct-btn-outline acct-btn-sm"
                        aria-label="Remove unavailable listing from favourites"
                        onClick={() => handleRemove(item)}
                      >
                        <HeartOff size={15} aria-hidden="true" />
                        {isRemoving ? 'Removing…' : 'Remove'}
                      </button>
                    </div>
                  </div>
                </li>
              );
            }

            const href = `/listing/${item.slug}`;
            return (
              <li key={item.listing_id} className="favourite-card">
                <Link href={href} className="favourite-cover favourite-cover-link" aria-label={`View ${item.title}`}>
                  {item.image_id ? (
                    <Image src={`/media/${item.image_id}?thumb=1`} alt={item.title} loading="lazy" unoptimized width={400} height={300} />
                  ) : (
                    <div className="favourite-cover-empty">
                      <ImageOff size={26} aria-hidden="true" />
                      <span>No photo</span>
                    </div>
                  )}
                </Link>
                <div className="favourite-body">
                  <div className="favourite-price">
                    {priceLabel({ price_type: item.price_type, price_paise: item.price_paise })}
                  </div>
                  <h2 className="favourite-title">
                    <Link href={href}>{item.title}</Link>
                  </h2>
                  <div className="favourite-meta">
                    {locationText && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <MapPin size={13} aria-hidden="true" /> {locationText}
                      </span>
                    )}
                    {item.condition && <span>{item.condition === 'new' ? 'New' : 'Used'}</span>}
                    {item.category_name && <span>{item.category_name}</span>}
                  </div>
                  <div className="favourite-footer">
                    <span style={{ fontSize: 12, color: 'var(--text-600)' }}>
                      {savedDate ? `Saved ${savedDate}` : 'Available'}
                    </span>
                    <button
                      type="button"
                      disabled={pending}
                      className="acct-btn acct-btn-outline acct-btn-sm"
                      aria-label={`Remove ${item.title} from favourites`}
                      onClick={() => handleRemove(item)}
                    >
                      <HeartOff size={15} aria-hidden="true" />
                      {isRemoving ? 'Removing…' : 'Remove'}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
