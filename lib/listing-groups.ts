export type ListingGroupKey = 'all' | 'active' | 'review';

export type ListingGroup = {
  key: ListingGroupKey;
  label: string;
  /** null means every non-archived status owned by the viewer. */
  statuses: readonly string[] | null;
};

/**
 * Visible My listings filter tabs: exactly three (All, Active, Under review).
 * Draft, paused, rejected, sold, expired and removed listings are never deleted or hidden;
 * they remain fully visible under All with accurate status badges and permitted actions.
 */
export const GROUPS: readonly ListingGroup[] = [
  { key: 'all', label: 'All', statuses: null },
  { key: 'active', label: 'Active', statuses: ['published'] },
  { key: 'review', label: 'Under review', statuses: ['pending_review'] },
];

export const DEFAULT_LISTING_GROUP: ListingGroupKey = 'all';

/** Resolve a `?group=` search parameter safely; unknown or legacy values (e.g. `inactive`) fall back to `all`. */
export function resolveListingGroup(raw: string | string[] | undefined): ListingGroupKey {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return GROUPS.some((g) => g.key === value) ? (value as ListingGroupKey) : DEFAULT_LISTING_GROUP;
}

export function listingGroupHref(group: ListingGroupKey): string {
  return group === DEFAULT_LISTING_GROUP ? '/my-listings' : `/my-listings?group=${group}`;
}

export function buildListingStatusCounts(rows: readonly { status: string; n: number }[]): {
  all: number;
  active: number;
  pending_review: number;
} {
  let all = 0;
  let active = 0;
  let pending_review = 0;
  for (const row of rows) {
    if (row.status === 'archived') continue;
    all += row.n;
    if (row.status === 'published') active += row.n;
    if (row.status === 'pending_review') pending_review += row.n;
  }
  return { all, active, pending_review };
}
