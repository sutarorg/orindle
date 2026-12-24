/**
 * Four page-local My Listings groups. Each maps to REAL database statuses; the individual status is
 * still shown as a badge on every row. "All" includes everything except archived (deleted) listings.
 */
export const GROUPS = {
  all: { label: 'All', statuses: null },
  active: { label: 'Active', statuses: ['published'] },
  review: { label: 'Under review', statuses: ['pending_review'] },
  inactive: { label: 'Drafts & inactive', statuses: ['draft', 'paused', 'rejected', 'sold', 'expired', 'removed'] },
} as const;
export type GroupKey = keyof typeof GROUPS;
export const isGroup = (value: string | undefined): value is GroupKey => value !== undefined && value in GROUPS;
