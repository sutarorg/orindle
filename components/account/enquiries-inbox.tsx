'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ExternalLink,
  Inbox,
  Mail,
  Phone,
  Search,
  Send,
  X,
} from 'lucide-react';
import { updateEnquiry } from '@/app/actions/account';
import { priceLabel } from '@/components/listing-card';
import {
  buildEnquiryHref,
  enquiryStatusMeta,
  filterEnquiries,
  formatEnquiryFullDate,
  formatEnquiryShortDate,
  participantDisplayName,
  participantInitials,
  type EnquiryRecord,
  type EnquiryScope,
} from '@/lib/enquiries-data';

export function EnquiriesInbox({
  viewerId,
  initialItems,
  initialScope,
  initialSelectedId,
  initialQuery,
}: {
  viewerId: string;
  initialItems: EnquiryRecord[];
  initialScope: EnquiryScope;
  initialSelectedId: string | null;
  initialQuery: string;
}) {
  const router = useRouter();
  const [items, setItems] = useState<EnquiryRecord[]>(initialItems);
  const [scope, setScope] = useState<EnquiryScope>(initialScope);
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId);
  const [query, setQuery] = useState<string>(initialQuery);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  useEffect(() => {
    setScope(initialScope);
    setSelectedId(initialSelectedId);
    setQuery(initialQuery);
  }, [initialScope, initialSelectedId, initialQuery]);

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const nextScope = params.get('scope') === 'sent' ? 'sent' : 'received';
      const nextId = params.get('id');
      const nextQuery = (params.get('q') ?? '').slice(0, 100);
      setScope(nextScope);
      setSelectedId(nextId);
      setQuery(nextQuery);
      setFeedback(null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const receivedItems = useMemo(() => items.filter((i) => i.seller_id === viewerId), [items, viewerId]);
  const sentItems = useMemo(() => items.filter((i) => i.buyer_id === viewerId), [items, viewerId]);
  const receivedNewCount = useMemo(() => receivedItems.filter((i) => i.status === 'new').length, [receivedItems]);

  const scopedItems = scope === 'received' ? receivedItems : sentItems;
  const visibleItems = useMemo(() => filterEnquiries(scopedItems, query), [scopedItems, query]);

  const selectedEnquiry = useMemo(() => {
    if (!selectedId) return null;
    return items.find((i) => i.id === selectedId) ?? null;
  }, [items, selectedId]);

  const deepLinkNotFound = Boolean(selectedId && !selectedEnquiry);

  function syncUrl(nextScope: EnquiryScope, nextId: string | null, nextQuery: string, push = true) {
    const href = buildEnquiryHref(nextScope, nextId, nextQuery);
    if (push) {
      window.history.pushState(null, '', href);
    } else {
      window.history.replaceState(null, '', href);
    }
  }

  function handleScopeChange(nextScope: EnquiryScope) {
    setScope(nextScope);
    setSelectedId(null);
    setFeedback(null);
    syncUrl(nextScope, null, query, true);
  }

  function handleSelectEnquiry(id: string) {
    setSelectedId(id);
    setFeedback(null);
    syncUrl(scope, id, query, true);
  }

  function handleBackToList() {
    setSelectedId(null);
    setFeedback(null);
    syncUrl(scope, null, query, true);
  }

  function handleQueryChange(value: string) {
    setQuery(value);
    syncUrl(scope, selectedId, value, false);
  }

  function handleStatusUpdate(enquiry: EnquiryRecord, nextStatus: 'read' | 'replied' | 'closed') {
    setFeedback(null);
    setPendingStatus(nextStatus);
    startTransition(async () => {
      const formData = new FormData();
      formData.set('id', enquiry.id);
      formData.set('status', nextStatus);
      const result = await updateEnquiry({}, formData);
      setPendingStatus(null);
      if (!result.ok) {
        setFeedback({ kind: 'err', text: result.message ?? 'The enquiry could not be updated.' });
      } else {
        setItems((prev) => prev.map((item) => (item.id === enquiry.id ? { ...item, status: nextStatus } : item)));
        setFeedback({ kind: 'ok', text: result.message ?? `Marked ${nextStatus}.` });
        router.refresh();
      }
    });
  }

  const emptyTitle = scope === 'received' ? 'No received enquiries yet' : 'No sent enquiries yet';
  const emptyText = scope === 'received'
    ? 'When a buyer sends an enquiry on one of your listings, it will appear here.'
    : 'When you contact a seller on a listing, your enquiry will appear here.';

  function renderDetail(enquiry: EnquiryRecord) {
    const name = participantDisplayName(enquiry.participant, enquiry.isReceived);
    const initials = participantInitials(name);
    const statusMeta = enquiryStatusMeta(enquiry.status);
    const location = [enquiry.participant?.city, enquiry.participant?.state].filter(Boolean).join(', ');
    const isReceived = enquiry.isReceived;
    const contact = enquiry.reply_contact?.trim() ?? '';
    const pref = enquiry.reply_preference === 'phone' ? 'phone' : 'email';
    const mailHref = pref === 'email' && contact && contact.includes('@') ? `mailto:${contact}` : null;
    const telHref = pref === 'phone' && contact && /^[+\d\s()-]{6,25}$/.test(contact) ? `tel:${contact.replace(/[^\d+]/g, '')}` : null;

    return (
      <>
        <div className="enquiry-mobile-back-bar">
          <button
            type="button"
            className="acct-btn acct-btn-outline acct-btn-sm enquiry-mobile-back"
            onClick={handleBackToList}
          >
            <ArrowLeft size={16} aria-hidden="true" /> Back to enquiries
          </button>
        </div>

        <div className="enquiry-detail-header">
          <div className="enquiry-detail-person">
            <span className="acct-avatar acct-avatar-md" aria-hidden="true">{initials}</span>
            <div style={{ minWidth: 0 }}>
              <h2 className="enquiry-detail-name">{name}</h2>
              <p className="enquiry-detail-sub">
                {isReceived ? 'Buyer enquiry received' : 'Enquiry you sent'}
                {location ? ` · ${location}` : ''}
              </p>
            </div>
          </div>
          <span className={statusMeta.badgeClass}>{statusMeta.label}</span>
        </div>

        <div className="enquiry-detail-body">
          {feedback && (
            <div
              role={feedback.kind === 'err' ? 'alert' : 'status'}
              className={`acct-alert ${feedback.kind === 'err' ? 'acct-alert-danger' : 'acct-alert-success'}`}
            >
              {feedback.kind === 'err' ? <AlertCircle size={16} aria-hidden="true" /> : <CheckCircle2 size={16} aria-hidden="true" />}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Real listing context */}
          <div className="enquiry-listing-context">
            <div className="enquiry-listing-info">
              {enquiry.liveListing?.image_id && (
                <Image
                  className="enquiry-listing-thumb"
                  src={`/media/${enquiry.liveListing.image_id}?thumb=1`}
                  alt=""
                  unoptimized
                  width={54}
                  height={44}
                />
              )}
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-600)' }}>
                  Listing
                </div>
                <div style={{ fontWeight: 800, color: 'var(--forest-950)', fontSize: 15, overflowWrap: 'anywhere' }}>
                  {enquiry.listing_title}
                </div>
                {enquiry.liveListing ? (
                  <div style={{ fontSize: 13, color: 'var(--text-700)', marginTop: 2 }}>
                    {priceLabel(enquiry.liveListing)}
                  </div>
                ) : (
                  <div style={{ fontSize: 12.5, color: 'var(--text-600)', marginTop: 2 }}>
                    This listing is not currently live on ORINDLE.
                  </div>
                )}
              </div>
            </div>
            {enquiry.liveListing && (
              <Link className="acct-btn acct-btn-outline acct-btn-sm" href={`/listing/${enquiry.liveListing.slug}`}>
                Open listing <ExternalLink size={14} aria-hidden="true" />
              </Link>
            )}
          </div>

          {/* Actual single enquiry record — no fabricated chat transcript */}
          <div className={`enquiry-message-card${isReceived ? '' : ' enquiry-message-card-outgoing'}`}>
            <div className="enquiry-message-label-row">
              <span>{isReceived ? 'Message from buyer' : 'Your enquiry message'}</span>
              <time dateTime={enquiry.created_at} style={{ color: 'var(--text-600)', fontWeight: 600 }}>
                {formatEnquiryFullDate(enquiry.created_at)}
              </time>
            </div>
            <p className="enquiry-message-text">{enquiry.message}</p>
          </div>

          {/* Allowed actions strictly matching ORINDLE's real enquiry model */}
          {isReceived ? (
            <div className="enquiry-actions-panel">
              <div>
                <h3 className="acct-card-title" style={{ fontSize: 15 }}>Contact buyer</h3>
                <p className="acct-card-desc">
                  The buyer asked to be contacted by {pref === 'phone' ? 'phone' : 'email'}.
                </p>
              </div>

              {mailHref ? (
                <div className="enquiry-actions-row">
                  <a className="acct-btn acct-btn-primary" href={mailHref}>
                    <Mail size={16} aria-hidden="true" /> Reply by email
                  </a>
                  <span style={{ fontSize: 13, color: 'var(--text-700)', overflowWrap: 'anywhere' }}>{contact}</span>
                </div>
              ) : telHref ? (
                <div className="enquiry-actions-row">
                  <a className="acct-btn acct-btn-primary" href={telHref}>
                    <Phone size={16} aria-hidden="true" /> Call {contact}
                  </a>
                  <span style={{ fontSize: 13, color: 'var(--text-700)' }}>Buyer chose phone contact</span>
                </div>
              ) : (
                <p className="acct-card-desc">No direct {pref} contact address is recorded on this enquiry.</p>
              )}

              <div style={{ borderTop: '1px solid var(--neutral-100)', paddingTop: 12, display: 'grid', gap: 8 }}>
                <span style={{ fontSize: 12.5, fontWeight: 750, color: 'var(--text-700)' }}>Update enquiry status</span>
                <div className="enquiry-actions-row">
                  {enquiry.status === 'new' && (
                    <button
                      type="button"
                      disabled={pending}
                      className="acct-btn acct-btn-outline acct-btn-sm"
                      onClick={() => handleStatusUpdate(enquiry, 'read')}
                    >
                      <Check size={15} aria-hidden="true" /> {pendingStatus === 'read' ? 'Updating…' : 'Mark as read'}
                    </button>
                  )}
                  {enquiry.status !== 'replied' && enquiry.status !== 'closed' && (
                    <button
                      type="button"
                      disabled={pending}
                      className="acct-btn acct-btn-outline acct-btn-sm"
                      onClick={() => handleStatusUpdate(enquiry, 'replied')}
                    >
                      <CheckCircle2 size={15} aria-hidden="true" /> {pendingStatus === 'replied' ? 'Updating…' : 'Mark as replied'}
                    </button>
                  )}
                  {enquiry.status !== 'closed' && (
                    <button
                      type="button"
                      disabled={pending}
                      className="acct-btn acct-btn-outline acct-btn-sm"
                      onClick={() => handleStatusUpdate(enquiry, 'closed')}
                    >
                      <X size={15} aria-hidden="true" /> {pendingStatus === 'closed' ? 'Updating…' : 'Mark as closed'}
                    </button>
                  )}
                  {enquiry.status === 'closed' && (
                    <span style={{ fontSize: 13, color: 'var(--text-600)' }}>This enquiry is marked closed.</span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="acct-alert acct-alert-info">
              <Send size={16} aria-hidden="true" />
              <div>
                <strong>Sent enquiry.</strong> The seller responds directly using the contact details you provided ({pref === 'phone' ? 'phone' : 'email'}). ORINDLE does not host an in-app chat thread for this enquiry.
              </div>
            </div>
          )}
        </div>
      </>
    );
  }

  return (
    <div className={`enquiries-inbox${selectedEnquiry ? ' enquiries-has-selection' : ''}`}>
      {/* Single semantic list pane: left column on >=900px, main view on <900px when no detail is selected */}
      <section className="enquiries-list-pane" aria-label="Enquiry inbox">
        <div className="enquiries-list-controls">
          <div className="acct-segmented-tabs acct-segmented-tabs-2" role="group" aria-label="Enquiry direction">
            <button
              type="button"
              className="acct-tab"
              aria-pressed={scope === 'received'}
              onClick={() => handleScopeChange('received')}
            >
              <span>Received</span>
              <span
                className={`acct-tab-count${receivedNewCount > 0 ? ' acct-tab-count-unread' : ''}`}
                aria-label={receivedNewCount > 0 ? `${receivedItems.length} received, ${receivedNewCount} new` : `${receivedItems.length} received`}
              >
                {receivedItems.length}
              </span>
            </button>
            <button
              type="button"
              className="acct-tab"
              aria-pressed={scope === 'sent'}
              onClick={() => handleScopeChange('sent')}
            >
              <span>Sent</span>
              <span className="acct-tab-count" aria-label={`${sentItems.length} sent`}>
                {sentItems.length}
              </span>
            </button>
          </div>

          <div className="enquiries-search-wrap">
            <Search size={16} aria-hidden="true" />
            <label htmlFor="enquiries-search" className="sr-only">Search enquiries</label>
            <input
              id="enquiries-search"
              type="search"
              className="enquiries-search-input"
              placeholder={`Search ${scope} enquiries…`}
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
            />
          </div>

          <div className="enquiries-list-meta">
            <span>
              {query.trim()
                ? `${visibleItems.length} of ${scopedItems.length} shown`
                : `${scopedItems.length} ${scope === 'received' ? 'received' : 'sent'}`}
            </span>
            {scope === 'received' && receivedNewCount > 0 && <span>{receivedNewCount} new</span>}
          </div>

          {deepLinkNotFound && (
            <div className="acct-alert acct-alert-warn" role="status">
              <AlertCircle size={16} aria-hidden="true" />
              <span>The requested enquiry link is not available in your account.</span>
            </div>
          )}
        </div>

        <div
          className="enquiries-list-scroll scroll-region"
          tabIndex={0}
          role="region"
          aria-label={`${scope === 'received' ? 'Received' : 'Sent'} enquiries list, ${visibleItems.length} shown`}
        >
          {visibleItems.length === 0 ? (
            <div style={{ padding: '32px 18px', textAlign: 'center' }}>
              <div className="empty-icon" style={{ margin: '0 auto 10px' }} aria-hidden="true">
                {scope === 'received' ? <Inbox size={20} /> : <Send size={20} />}
              </div>
              <h3 className="acct-card-title" style={{ fontSize: 16 }}>{emptyTitle}</h3>
              <p className="acct-card-desc" style={{ marginTop: 6 }}>{emptyText}</p>
              {query.trim() && (
                <button
                  type="button"
                  className="acct-btn acct-btn-outline acct-btn-sm"
                  style={{ marginTop: 12 }}
                  onClick={() => handleQueryChange('')}
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            visibleItems.map((item) => {
              const name = participantDisplayName(item.participant, item.isReceived);
              const initials = participantInitials(name);
              const statusMeta = enquiryStatusMeta(item.status);
              const isUnread = item.isReceived && item.status === 'new';
              const isSelected = selectedEnquiry?.id === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`enquiry-row${isUnread ? ' enquiry-row-unread' : ''}`}
                  aria-current={isSelected ? 'true' : undefined}
                  onClick={() => handleSelectEnquiry(item.id)}
                >
                  <span className="acct-avatar acct-avatar-sm" aria-hidden="true">{initials}</span>
                  <span style={{ minWidth: 0, display: 'block' }}>
                    <span className="enquiry-row-top">
                      <span className="enquiry-row-name-wrap">
                        {isUnread && <span className="enquiry-unread-dot" aria-label="Unread" />}
                        <span className="enquiry-row-name">{name}</span>
                      </span>
                      <span className="enquiry-row-time">{formatEnquiryShortDate(item.created_at)}</span>
                    </span>
                    <span className="enquiry-row-listing">{item.listing_title}</span>
                    <span className="enquiry-row-preview">{item.message}</span>
                    <span className="enquiry-row-footer">
                      <span className={statusMeta.badgeClass}>{statusMeta.label}</span>
                      <span style={{ fontSize: 11.5, color: 'var(--text-600)' }}>
                        {item.isReceived ? 'Received' : 'Sent'}
                      </span>
                    </span>
                  </span>
                </button>
              );
            })
          )}
        </div>

        {visibleItems.length > 3 && (
          <div
            style={{
              padding: '8px 16px',
              borderTop: '1px solid var(--neutral-200)',
              background: 'var(--white)',
              fontSize: 12,
              color: 'var(--text-600)',
              display: 'flex',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <span>Scroll list for older enquiries</span>
            <span>{visibleItems.length} total</span>
          </div>
        )}
      </section>

      {/* Single semantic detail pane: right column on >=900px, dedicated detail view on <900px when selected */}
      <section className="enquiries-detail-pane" aria-label="Selected enquiry detail">
        {selectedEnquiry ? (
          renderDetail(selectedEnquiry)
        ) : (
          <div className="enquiries-detail-empty">
            <div className="empty-icon" aria-hidden="true">
              <Inbox size={22} />
            </div>
            <h2>{deepLinkNotFound ? 'Enquiry not found' : 'Select an enquiry'}</h2>
            <p>
              {deepLinkNotFound
                ? 'The requested enquiry link is not available in your account.'
                : 'Choose an enquiry from the list on the left to read the message, view the listing context, and take available actions.'}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
