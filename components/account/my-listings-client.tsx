'use client';

import { useEffect, useId, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  ImageOff,
  Layers,
  MapPin,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  PlusCircle,
  Send,
  Trash2,
} from 'lucide-react';
import { transitionListing } from '@/app/actions/account';
import { priceLabel } from '@/components/listing-card';
import { ACTIONS } from '@/lib/listing-actions';

export type SerializedMyListing = {
  id: string;
  slug: string;
  title: string;
  price_type: string;
  price_paise: string | null;
  condition: string | null;
  city: string | null;
  state: string | null;
  locality: string | null;
  category_name: string | null;
  status: string;
  status_reason: string | null;
  image_id: string | null;
  published_at: string | null;
  updated_at: string;
  expires_at: string | null;
  views: number;
  enquiries: number;
};

const STATUS_META: Record<string, { label: string; badgeClass: string; hint: string }> = {
  published: { label: 'Active', badgeClass: 'acct-badge acct-badge-success', hint: 'Live on ORINDLE' },
  pending_review: { label: 'Under review', badgeClass: 'acct-badge acct-badge-warn', hint: 'Waiting for quality review' },
  draft: { label: 'Draft', badgeClass: 'acct-badge acct-badge-neutral', hint: 'Not yet submitted for review' },
  rejected: { label: 'Rejected', badgeClass: 'acct-badge acct-badge-danger', hint: 'See reviewer note below' },
  paused: { label: 'Paused', badgeClass: 'acct-badge acct-badge-neutral', hint: 'Hidden from buyers until resumed' },
  sold: { label: 'Sold', badgeClass: 'acct-badge acct-badge-forest', hint: 'Marked as sold' },
  expired: { label: 'Expired', badgeClass: 'acct-badge acct-badge-warn', hint: 'Expired — renew to republish' },
  removed: { label: 'Removed', badgeClass: 'acct-badge acct-badge-danger', hint: 'Removed by moderation' },
  archived: { label: 'Deleted', badgeClass: 'acct-badge acct-badge-neutral', hint: 'Archived' },
};

const CONFIRM_ACTIONS: Record<string, { title: string; description: string; confirmLabel: string; danger: boolean }> = {
  archive: {
    title: 'Delete this listing?',
    description: 'Deleting archives this ad so buyers can no longer find or open it. It will be removed from your active list.',
    confirmLabel: 'Delete listing',
    danger: true,
  },
  sold: {
    title: 'Mark this listing as sold?',
    description: 'Marking an item sold removes it from live search results and frees up one slot in your active listing allowance.',
    confirmLabel: 'Mark as sold',
    danger: false,
  },
};

function formatDateIST(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
}

function pickPrimaryAction(status: string, actions: [string, string][]): string | null {
  if (status === 'published' || status === 'paused' || status === 'draft' || status === 'rejected') return 'edit';
  const preferred: Record<string, string> = {
    draft: 'submit',
    rejected: 'submit',
    pending_review: 'withdraw',
    paused: 'resume',
    expired: 'renew',
    sold: 'archive',
  };
  const target = preferred[status];
  if (target && actions.some(([action]) => action === target)) return target;
  return actions[0]?.[0] ?? null;
}

export function MyListingsClient({
  items,
  group,
  totalCount,
}: {
  items: SerializedMyListing[];
  group: string;
  totalCount: number;
}) {
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<{ listing: SerializedMyListing; action: string; label: string } | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const dialogTitleId = useId();
  const dialogDescId = useId();

  useEffect(() => {
    if (!openMenuId) return;
    const onDocClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest('[data-listing-menu]')) setOpenMenuId(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenuId(null);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [openMenuId]);

  useEffect(() => {
    if (!pendingConfirm) return;
    cancelBtnRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !pending) {
        setPendingConfirm(null);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [pendingConfirm, pending]);

  function runAction(listing: SerializedMyListing, action: string, actionLabel: string) {
    setOpenMenuId(null);
    setFeedback(null);
    setBusyKey(`${listing.id}:${action}`);
    startTransition(async () => {
      const formData = new FormData();
      formData.set('id', listing.id);
      formData.set('action', action);
      const result = await transitionListing({}, formData);
      setBusyKey(null);
      if (!result.ok) {
        setFeedback({ kind: 'err', text: `${listing.title}: ${result.message ?? 'Action could not be completed.'}` });
      } else {
        setFeedback({ kind: 'ok', text: `${listing.title} — ${actionLabel} completed. ${result.message ?? ''}`.trim() });
      }
    });
  }

  function requestAction(listing: SerializedMyListing, action: string, actionLabel: string, el?: HTMLElement | null) {
    setOpenMenuId(null);
    if (CONFIRM_ACTIONS[action]) {
      triggerRef.current = el ?? (document.activeElement as HTMLElement | null);
      setPendingConfirm({ listing, action, label: actionLabel });
      return;
    }
    runAction(listing, action, actionLabel);
  }

  function closeConfirm() {
    if (pending) return;
    setPendingConfirm(null);
    triggerRef.current?.focus();
  }

  return (
    <div style={{ display: 'grid', gap: 16, minWidth: 0 }}>
      {feedback && (
        <div
          role={feedback.kind === 'err' ? 'alert' : 'status'}
          className={`acct-alert ${feedback.kind === 'err' ? 'acct-alert-danger' : 'acct-alert-success'}`}
        >
          {feedback.kind === 'err' ? <AlertCircle size={17} aria-hidden="true" /> : <CheckCircle2 size={17} aria-hidden="true" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {items.length === 0 ? (
        totalCount === 0 ? (
          <section className="acct-card" style={{ textAlign: 'center', padding: '40px 22px' }}>
            <div className="empty-icon" style={{ margin: '0 auto 12px' }} aria-hidden="true">
              <Layers size={22} />
            </div>
            <h2 className="acct-card-title" style={{ fontSize: 20 }}>You have not posted any listings yet</h2>
            <p className="acct-card-desc" style={{ maxWidth: '46ch', margin: '8px auto 18px' }}>
              Post your first ad with clear details and photos. Once submitted, it goes through quality review before appearing live on ORINDLE.
            </p>
            <Link className="acct-btn acct-btn-primary" href="/post-ad">
              <PlusCircle size={17} aria-hidden="true" /> Post an Ad
            </Link>
          </section>
        ) : (
          <section className="acct-card" style={{ textAlign: 'center', padding: '36px 20px' }}>
            <div className="empty-icon" style={{ margin: '0 auto 12px' }} aria-hidden="true">
              <CheckCircle2 size={22} />
            </div>
            <h2 className="acct-card-title" style={{ fontSize: 19 }}>
              {group === 'active' ? 'No active listings right now' : 'No listings under review right now'}
            </h2>
            <p className="acct-card-desc" style={{ maxWidth: '48ch', margin: '8px auto 18px' }}>
              {group === 'active'
                ? 'You have other listings under All (such as drafts, under review, paused, sold or expired). Open All to view or submit them.'
                : 'None of your ads are currently waiting for review. You can inspect all of your listings under All or post a new ad.'}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
              <Link className="acct-btn acct-btn-forest" href="/my-listings">
                View all listings ({totalCount})
              </Link>
              <Link className="acct-btn acct-btn-outline" href="/post-ad">
                Post an Ad
              </Link>
            </div>
          </section>
        )
      ) : (
      <div className="listings-grid">
        {items.map((listing) => {
          const statusInfo = STATUS_META[listing.status] ?? {
            label: listing.status.replaceAll('_', ' '),
            badgeClass: 'acct-badge acct-badge-neutral',
            hint: '',
          };
          const allowedActions = ACTIONS[listing.status] ?? [];
          const primaryKey = pickPrimaryAction(listing.status, allowedActions);
          const isLive = listing.status === 'published';
          const canEdit = listing.status !== 'removed' && listing.status !== 'archived' && listing.status !== 'sold';
          const updatedDate = formatDateIST(listing.published_at ?? listing.updated_at);
          const expiredDate = listing.status === 'expired' ? formatDateIST(listing.expires_at) : null;
          const locationText = [listing.locality, listing.city, listing.state].filter(Boolean).join(', ');
          const menuOpen = openMenuId === listing.id;

          // Build visible primary action buttons + contextual overflow actions strictly from ACTIONS[status] + existing routes.
          const primaryTransition = primaryKey && primaryKey !== 'edit'
            ? allowedActions.find(([action]) => action === primaryKey)
            : null;
          const secondaryTransitions = allowedActions.filter(([action]) => action !== primaryKey);

          const overflowItems: React.ReactNode[] = [];
          if (isLive) {
            overflowItems.push(
              <Link key="view" role="menuitem" className="listing-more-item" href={`/listing/${listing.slug}`} onClick={() => setOpenMenuId(null)}>
                <Eye size={15} aria-hidden="true" /> View public listing
              </Link>
            );
          }
          if (listing.status === 'rejected') {
            overflowItems.push(
              <Link key="appeal" role="menuitem" className="listing-more-item" href="/contact?kind=appeal" onClick={() => setOpenMenuId(null)}>
                <Send size={15} aria-hidden="true" /> Contact support / Appeal
              </Link>
            );
          }
          for (const [action, actionLabel] of secondaryTransitions) {
            const isDestructive = action === 'archive' || action === 'sold';
            overflowItems.push(
              <button
                key={action}
                type="button"
                role="menuitem"
                disabled={pending}
                className={`listing-more-item${isDestructive ? ' listing-more-item-danger' : ''}`}
                onClick={(e) => requestAction(listing, action, actionLabel, e.currentTarget)}
              >
                {action === 'archive' && <Trash2 size={15} aria-hidden="true" />}
                {actionLabel}
              </button>
            );
          }

          return (
            <article key={listing.id} className="listing-workspace-card" aria-label={listing.title}>
              <div className="listing-cover-frame">
                {listing.image_id ? (
                  <Image
                    src={`/media/${listing.image_id}?thumb=1`}
                    alt={listing.title}
                    loading="lazy"
                    unoptimized
                    width={224}
                    height={168}
                  />
                ) : (
                  <div className="listing-cover-empty">
                    <ImageOff size={24} aria-hidden="true" />
                    <span>No photo yet</span>
                  </div>
                )}
              </div>

              <div className="listing-card-main">
                <div className="listing-card-top">
                  <div className="listing-card-title-group">
                    <div className="listing-card-title-row">
                      <span className={statusInfo.badgeClass}>{statusInfo.label}</span>
                      {listing.category_name && (
                        <span className="acct-badge acct-badge-neutral">{listing.category_name}</span>
                      )}
                    </div>
                    <h2 className="listing-card-title">
                      {isLive ? <Link href={`/listing/${listing.slug}`}>{listing.title}</Link> : listing.title}
                    </h2>
                  </div>
                  <div className="listing-card-price">{priceLabel(listing)}</div>
                </div>

                <div className="listing-card-meta">
                  {locationText && (
                    <span><MapPin size={14} aria-hidden="true" /> {locationText}</span>
                  )}
                  {listing.condition && (
                    <span>{listing.condition === 'new' ? 'New' : 'Used'}</span>
                  )}
                  <span><Eye size={14} aria-hidden="true" /> {listing.views} {listing.views === 1 ? 'view' : 'views'}</span>
                  <span><MessageSquare size={14} aria-hidden="true" /> {listing.enquiries} {listing.enquiries === 1 ? 'enquiry' : 'enquiries'}</span>
                  {updatedDate && <span>{isLive ? `Published ${updatedDate}` : `Updated ${updatedDate}`}</span>}
                  {!listing.status_reason && statusInfo.hint && !expiredDate && (
                    <span>· {statusInfo.hint}</span>
                  )}
                  {expiredDate && <span>· Expired on {expiredDate}</span>}
                </div>

                {listing.status_reason && (
                  <div className="listing-reason-box" role="note">
                    <AlertCircle size={16} aria-hidden="true" style={{ flex: 'none', marginTop: 2 }} />
                    <div>
                      <strong>Reviewer note: </strong>
                      {listing.status_reason}
                    </div>
                  </div>
                )}

                <div className="listing-card-actions">
                  <div className="listing-actions-primary">
                    {canEdit && (
                      <Link className="acct-btn acct-btn-outline acct-btn-sm" href={`/my-listings/${listing.id}/edit`}>
                        <Pencil size={14} aria-hidden="true" /> Edit
                      </Link>
                    )}
                    {isLive && (
                      <Link className="acct-btn acct-btn-outline acct-btn-sm" href={`/listing/${listing.slug}`}>
                        <Eye size={14} aria-hidden="true" /> View listing
                      </Link>
                    )}
                    {primaryTransition && (
                      <button
                        type="button"
                        disabled={pending}
                        className={`acct-btn ${primaryTransition[0] === 'archive' || primaryTransition[0] === 'sold' ? 'acct-btn-danger' : 'acct-btn-primary'} acct-btn-sm`}
                        onClick={(e) => requestAction(listing, primaryTransition[0], primaryTransition[1], e.currentTarget)}
                      >
                        {busyKey === `${listing.id}:${primaryTransition[0]}` ? 'Updating…' : primaryTransition[1]}
                      </button>
                    )}
                    {listing.status === 'rejected' && (
                      <Link className="acct-btn acct-btn-outline acct-btn-sm" href="/contact?kind=appeal">
                        Appeal decision
                      </Link>
                    )}
                  </div>

                  {overflowItems.length > 0 && (
                    <div className="listing-more-wrap" data-listing-menu>
                      <button
                        type="button"
                        className="acct-btn acct-btn-outline acct-btn-sm"
                        aria-haspopup="menu"
                        aria-expanded={menuOpen}
                        aria-label={`More actions for ${listing.title}`}
                        onClick={() => setOpenMenuId(menuOpen ? null : listing.id)}
                      >
                        <MoreHorizontal size={16} aria-hidden="true" /> More actions
                      </button>
                      {menuOpen && (
                        <div className="listing-more-menu" role="menu" aria-label={`Actions for ${listing.title}`}>
                          {overflowItems}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      )}

      {pendingConfirm && (
        <div className="acct-dialog-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeConfirm(); }}>
          <div
            ref={dialogRef}
            className="acct-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={dialogTitleId}
            aria-describedby={dialogDescId}
          >
            <h2 id={dialogTitleId} className="acct-dialog-title">
              {CONFIRM_ACTIONS[pendingConfirm.action]?.title ?? `Confirm ${pendingConfirm.label}?`}
            </h2>
            <p id={dialogDescId} className="acct-dialog-body">
              <strong>{pendingConfirm.listing.title}</strong> — {CONFIRM_ACTIONS[pendingConfirm.action]?.description ?? 'Please confirm this action.'}
            </p>
            <div className="acct-dialog-actions">
              <button ref={cancelBtnRef} type="button" disabled={pending} className="acct-btn acct-btn-outline" onClick={closeConfirm}>
                Cancel
              </button>
              <button
                type="button"
                disabled={pending}
                className={`acct-btn ${CONFIRM_ACTIONS[pendingConfirm.action]?.danger ? 'acct-btn-danger-solid' : 'acct-btn-primary'}`}
                onClick={() => {
                  const item = pendingConfirm;
                  setPendingConfirm(null);
                  runAction(item.listing, item.action, item.label);
                }}
              >
                {pending ? 'Updating…' : (CONFIRM_ACTIONS[pendingConfirm.action]?.confirmLabel ?? pendingConfirm.label)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
