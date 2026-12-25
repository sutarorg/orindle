import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GROUPS, buildListingStatusCounts, listingGroupHref, resolveListingGroup } from '../lib/listing-groups';
import {
  buildEnquiryHref,
  enquiryStatusMeta,
  filterEnquiries,
  participantDisplayName,
  participantInitials,
  resolveEnquiryScope,
  sanitizeEnquiryId,
  sanitizeSearchQuery,
  type EnquiryRecord,
} from '../lib/enquiries-data';
import { buildDailySeries30, formatDisplayDate } from '../lib/analytics-series';
import { deriveSubscriptionPhase, formatPeriodDate } from '../lib/subscription-status';

test('my listings exposes exactly three filter tabs and keeps legacy/unknown groups safe', () => {
  assert.deepEqual(GROUPS.map((g) => g.label), ['All', 'Active', 'Under review']);
  assert.deepEqual(GROUPS.map((g) => g.key), ['all', 'active', 'review']);
  assert.equal(GROUPS[0]!.statuses, null, 'All returns every non-archived status (drafts, paused, rejected, sold, expired, removed stay visible)');
  assert.deepEqual(GROUPS[1]!.statuses, ['published']);
  assert.deepEqual(GROUPS[2]!.statuses, ['pending_review']);

  assert.equal(resolveListingGroup(undefined), 'all');
  assert.equal(resolveListingGroup('inactive'), 'all', 'legacy inactive URL safely falls back to all');
  assert.equal(resolveListingGroup('unknown'), 'all');
  assert.equal(resolveListingGroup('active'), 'active');
  assert.equal(resolveListingGroup('review'), 'review');
  assert.equal(resolveListingGroup(['review', 'active']), 'review');

  assert.equal(listingGroupHref('all'), '/my-listings');
  assert.equal(listingGroupHref('active'), '/my-listings?group=active');
  assert.equal(listingGroupHref('review'), '/my-listings?group=review');
});

test('buildListingStatusCounts includes every non-archived status in All and excludes archived', () => {
  const counts = buildListingStatusCounts([
    { status: 'published', n: 3 },
    { status: 'pending_review', n: 2 },
    { status: 'draft', n: 4 },
    { status: 'rejected', n: 1 },
    { status: 'paused', n: 2 },
    { status: 'sold', n: 1 },
    { status: 'expired', n: 1 },
    { status: 'removed', n: 1 },
    { status: 'archived', n: 5 },
  ]);
  assert.deepEqual(counts, { all: 15, active: 3, pending_review: 2 });
});

test('enquiries helpers validate deep-link params, derive safe initials and filter safely', () => {
  assert.equal(resolveEnquiryScope(undefined), 'received');
  assert.equal(resolveEnquiryScope('sent'), 'sent');
  assert.equal(resolveEnquiryScope('invalid'), 'received');

  const validUuid = '123e4567-e89b-12d3-a456-426614174000';
  assert.equal(sanitizeEnquiryId(validUuid), validUuid);
  assert.equal(sanitizeEnquiryId('not-a-uuid'), null);
  assert.equal(sanitizeEnquiryId(undefined), null);
  assert.equal(sanitizeSearchQuery('  desk  '), 'desk');

  assert.equal(participantDisplayName({ id: '1', username: 'meera', display_name: 'Meera Deshmukh', city: 'Pune', state: 'Maharashtra' }, true), 'Meera Deshmukh');
  assert.equal(participantDisplayName({ id: '1', username: 'meera', display_name: null, city: null, state: null }, true), '@meera');
  assert.equal(participantDisplayName(null, true), 'Buyer');
  assert.equal(participantDisplayName(null, false), 'Seller');
  assert.equal(participantInitials('Meera Deshmukh'), 'MD');
  assert.equal(participantInitials('Aarav'), 'AA');
  assert.equal(participantInitials('@pooja'), 'PO');

  assert.equal(enquiryStatusMeta('new').label, 'New');
  assert.equal(enquiryStatusMeta('replied').label, 'Replied');
  assert.equal(enquiryStatusMeta('closed').label, 'Closed');

  assert.equal(buildEnquiryHref('received', null, ''), '/enquiries');
  assert.equal(buildEnquiryHref('sent', validUuid, 'desk'), `/enquiries?scope=sent&id=${validUuid}&q=desk`);

  const sample: EnquiryRecord[] = [
    {
      id: validUuid,
      listing_id: validUuid,
      listing_title: 'Teak Study Desk',
      buyer_id: 'b1',
      seller_id: 's1',
      message: 'Available this weekend?',
      reply_preference: 'email',
      reply_contact: 'buyer@example.test',
      status: 'new',
      created_at: '2026-12-25T05:00:00.000Z',
      isReceived: true,
      participant: { id: 'b1', username: 'meera', display_name: 'Meera Deshmukh', city: 'Pune', state: 'Maharashtra' },
      liveListing: null,
    },
  ];
  assert.equal(filterEnquiries(sample, 'meera').length, 1);
  assert.equal(filterEnquiries(sample, 'weekend').length, 1);
  assert.equal(filterEnquiries(sample, 'bicycle').length, 0);
});

test('buildDailySeries30 generates a continuous 30-day window across year boundaries with confirmed zeros', () => {
  const series = buildDailySeries30(
    '2026-01-05',
    [
      { day: '2025-12-31', views: 4 },
      { day: '2026-01-05', views: 2 },
      { day: '2026-01-05', views: 3 },
    ],
    [
      { day: '2026-01-02', enquiries: 1 },
    ]
  );
  assert.equal(series.length, 30);
  assert.equal(series[0]!.date, '2025-12-07');
  assert.equal(series[29]!.date, '2026-01-05');
  const dec31 = series.find((p) => p.date === '2025-12-31')!;
  assert.equal(dec31.views, 4);
  assert.equal(dec31.enquiries, 0, 'unrecorded days show confirmed 0, never invented values');
  const jan02 = series.find((p) => p.date === '2026-01-02')!;
  assert.equal(jan02.views, 0);
  assert.equal(jan02.enquiries, 1);
  const jan05 = series.find((p) => p.date === '2026-01-05')!;
  assert.equal(jan05.views, 3);
  assert.equal(jan05.enquiries, 0);
  assert.match(formatDisplayDate('2026-12-25'), /25 Dec 2026/);
});

test('deriveSubscriptionPhase reflects real subscription states without dark patterns', () => {
  const now = new Date('2026-12-25T12:00:00Z');
  const future = '2027-01-24T12:00:00Z';
  const past = '2026-12-01T12:00:00Z';
  const freePlan = { plan: 'free' as const, quota: 10, active_count: 2 };
  const premPlan = { plan: 'premium' as const, quota: 30, active_count: 2 };
  const closedGate = { open: false, mode: null, reason: 'not_configured' };
  const openGate = { open: true, mode: 'test', reason: 'ok' };

  assert.equal(deriveSubscriptionPhase(freePlan, null, closedGate, now), 'free_gate_closed');
  assert.equal(deriveSubscriptionPhase(freePlan, null, openGate, now), 'free_ready');
  assert.equal(
    deriveSubscriptionPhase(
      freePlan,
      { status: 'created', checkout_verified_at: null, cancel_at_period_end: false, current_period_end: null },
      openGate,
      now
    ),
    'checkout_in_progress'
  );
  assert.equal(
    deriveSubscriptionPhase(
      freePlan,
      { status: 'authenticated', checkout_verified_at: now.toISOString(), cancel_at_period_end: false, current_period_end: null },
      openGate,
      now
    ),
    'awaiting_first_invoice'
  );
  assert.equal(
    deriveSubscriptionPhase(
      premPlan,
      { status: 'active', checkout_verified_at: now.toISOString(), cancel_at_period_end: false, current_period_end: future },
      openGate,
      now
    ),
    'active_premium'
  );
  assert.equal(
    deriveSubscriptionPhase(
      premPlan,
      { status: 'cancelled', checkout_verified_at: now.toISOString(), cancel_at_period_end: true, current_period_end: future },
      openGate,
      now
    ),
    'active_premium_cancelling'
  );
  assert.equal(
    deriveSubscriptionPhase(
      { plan: 'free', quota: 30, active_count: 2 },
      { status: 'past_due', checkout_verified_at: now.toISOString(), cancel_at_period_end: false, current_period_end: future },
      openGate,
      now
    ),
    'renewal_issue'
  );
  assert.equal(
    deriveSubscriptionPhase(
      freePlan,
      { status: 'expired', checkout_verified_at: null, cancel_at_period_end: false, current_period_end: past },
      closedGate,
      now
    ),
    'checkout_failed'
  );
  assert.ok(formatPeriodDate(future)?.includes('2027'));
});
