import { citySlug } from './locations';

export type SearchFilters = {
  q: string; city: string; category: string; condition: '' | 'new' | 'used';
  min: string; max: string; sort: 'newest' | 'price-low' | 'price-high' | 'relevance'; page: number;
};
type Raw = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (typeof v === 'string' ? v : '').trim();

/** Invalid values are dropped. Query parameters are filters, never permissions. */
export function parseSearch(raw: Raw): SearchFilters {
  const rupees = (v: string) => (/^\d{1,10}$/.test(v) ? v : '');
  const q = one(raw.q).slice(0, 80);
  const sort = one(raw.sort);
  const condition = one(raw.condition);
  const category = one(raw.category);
  return {
    q, city: one(raw.city).slice(0, 60), category: /^[a-z0-9-]{1,40}$/.test(category) ? category : '',
    condition: condition === 'new' || condition === 'used' ? condition : '',
    min: rupees(one(raw.min)), max: rupees(one(raw.max)),
    sort: sort === 'price-low' || sort === 'price-high' || sort === 'newest' ? sort : q ? 'relevance' : 'newest',
    page: Math.min(50, Math.max(1, Number.parseInt(one(raw.page), 10) || 1)),
  };
}

/** Prefix match on up to eight words: "iph 13" → "iph:* & 13:*". */
export const toPrefixQuery = (q: string) => (q.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).slice(0, 8).map((w) => `${w}:*`).join(' & ');

export function filterSql(f: SearchFilters) {
  const where = ["l.status = 'published'"];
  const params: unknown[] = [];
  const add = (clause: (n: string) => string, value: unknown) => { params.push(value); where.push(clause(`$${params.length}`)); };
  const tsq = toPrefixQuery(f.q);
  if (f.q) add((n) => `l.search @@ to_tsquery('simple', ${n})`, tsq || 'zzzznomatch');
  if (f.city) add((n) => `l.city_slug = ${n}`, citySlug(f.city));
  if (f.category) add((n) => `l.category_slug = ${n}`, f.category);
  if (f.condition) add((n) => `l.condition = ${n}`, f.condition);
  if (f.min) add((n) => `l.price_paise >= ${n}`, `${f.min}00`);
  if (f.max) add((n) => `l.price_paise <= ${n}`, `${f.max}00`);
  const rank = tsq && f.sort === 'relevance' ? `ts_rank(l.search, to_tsquery('simple', $1)) desc, ` : '';
  const order = f.sort === 'price-low' ? 'l.price_paise asc nulls last, l.id'
    : f.sort === 'price-high' ? 'l.price_paise desc nulls last, l.id'
    : `${rank}l.published_at desc, l.id`;
  return { where: where.join(' and '), order, params };
}
