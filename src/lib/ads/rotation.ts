/**
 * Fair-delivery rotation for Orindle's shared advertising pool.
 *
 * Every paid membership shares one pool — no advertiser owns a slot. Selection
 * is a deficit round-robin: an advertiser that has received fewer impressions
 * than its peers in the recent window is prioritised, with a random tie-break so
 * the visible order is never deterministic. Pure functions only, so the policy is
 * unit-testable without a database.
 */

export interface RotationCandidate {
  /** Creative id — stable identity for the advertiser's current creative. */
  creativeId: string;
  advertiserId: string;
  /** Impressions already delivered in the weighting window. */
  delivered: number;
  /** Weighted target share; active paid memberships all default to 1. */
  weight?: number;
}

export interface RotationContext {
  /** Advertisers already placed on the current page (never repeat by default). */
  usedAdvertiserIds?: string[];
  /** Deterministic randomness for tests; defaults to Math.random. */
  random?: () => number;
}

export interface RotationPick {
  creativeId: string;
  advertiserId: string;
  /** Higher is more deserving; exposed for explainability in admin reports. */
  deficit: number;
}

/**
 * Rank candidates by delivery deficit.
 *
 * deficit = (totalDelivered / totalWeight) · weight − delivered
 *
 * With equal weights this reduces to "least-served goes first". A small jitter
 * (strictly below 1) breaks ties without letting a well-served advertiser
 * overtake a badly under-served one, so rotation stays fair while the visible
 * order still varies between page views.
 */
export function rankCandidates(
  candidates: RotationCandidate[],
  context: RotationContext = {},
): RotationPick[] {
  const random = context.random ?? Math.random;
  const used = new Set(context.usedAdvertiserIds ?? []);
  const eligible = candidates.filter(
    (candidate) => !used.has(candidate.advertiserId),
  );
  const totalWeight = eligible.reduce(
    (sum, candidate) => sum + (candidate.weight ?? 1),
    0,
  );
  const totalDelivered = eligible.reduce(
    (sum, candidate) => sum + candidate.delivered,
    0,
  );
  const averagePerWeight = totalWeight > 0 ? totalDelivered / totalWeight : 0;

  return eligible
    .map((candidate) => {
      const weight = candidate.weight ?? 1;
      const target = averagePerWeight * weight;
      return {
        creativeId: candidate.creativeId,
        advertiserId: candidate.advertiserId,
        deficit: target - candidate.delivered,
        jitter: random(),
      };
    })
    .sort((a, b) => {
      if (b.deficit !== a.deficit) return b.deficit - a.deficit;
      if (b.jitter !== a.jitter) return b.jitter - a.jitter;
      return a.creativeId.localeCompare(b.creativeId);
    })
    .map(({ creativeId, advertiserId, deficit }) => ({
      creativeId,
      advertiserId,
      deficit,
    }));
}

/**
 * Choose creatives for every slot on a page, never repeating an advertiser
 * (Orindle's default: one advertiser appears at most once per page).
 * Returns null for slots with no eligible inventory.
 */
export function selectForPage(
  candidates: RotationCandidate[],
  slotCount: number,
  context: RotationContext = {},
): Array<RotationPick | null> {
  const picks: Array<RotationPick | null> = [];
  const used = [...(context.usedAdvertiserIds ?? [])];
  const remaining = [...candidates];

  for (let slot = 0; slot < slotCount; slot += 1) {
    const ranked = rankCandidates(remaining, {
      usedAdvertiserIds: used,
      random: context.random,
    });
    const pick = ranked[0] ?? null;
    picks.push(pick);
    if (!pick) continue;
    used.push(pick.advertiserId);
    const index = remaining.findIndex(
      (candidate) => candidate.creativeId === pick.creativeId,
    );
    if (index >= 0) remaining.splice(index, 1);
  }
  return picks;
}

/** Frequency window used by the reports and the rotation weights. */
export const ROTATION_WINDOW_DAYS = 7;

/** Conservative delivery cap per reader session, per advertiser. */
export const MAX_IMPRESSIONS_PER_ADVERTISER_PER_SESSION = 3;
