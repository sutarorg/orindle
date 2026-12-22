import { z } from 'zod';
import { parseRupees } from './billing/money';
import { STATES } from './locations';

const text = (max: number) => z.string().trim().max(max);
export const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address.').max(254));
export const password = z.string().min(10, 'Use at least 10 characters.').max(72, 'Use at most 72 characters.');

/** "9876543210", "+91 98765-43210" or "09876543210" → "+919876543210"; empty stays empty. */
export function normalizePhone(input: string): string | null {
  if (!input.trim()) return '';
  const digits = input.replace(/[\s\-()]/g, '').replace(/^(\+91|91(?=\d{10}$)|0)/, '');
  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
}
export const phone = z.string().transform((value, ctx) => {
  const result = normalizePhone(value);
  if (result === null) { ctx.addIssue({ code: 'custom', message: 'Enter a 10-digit Indian mobile number.' }); return z.NEVER; }
  return result;
});

const state = z.union([z.literal(''), z.enum(STATES)]);

export const listingInput = z.object({
  category: z.string().regex(/^[a-z0-9-]{2,40}$/, 'Choose a category.'),
  title: text(100), description: text(4000),
  price_type: z.enum(['fixed', 'negotiable', 'on_request']).default('fixed'),
  price: text(16).default(''),
  condition: z.enum(['', 'new', 'used']).default(''),
  state: state.default(''), city: text(60).default(''), locality: text(80).default(''),
  pin_code: z.union([z.literal(''), z.string().regex(/^[1-9]\d{5}$/, 'Enter a 6-digit PIN code.')]).default(''),
  version: z.coerce.number().int().positive().optional(),
}).transform(({ price, ...rest }, ctx) => {
  let price_paise = '';
  if (rest.price_type !== 'on_request' && price.trim()) {
    try {
      const paise = parseRupees(price.replace(/,/g, '')).amountMinor;
      if (paise < 0n || paise > 1_000_000_000_000n) throw new RangeError();
      price_paise = paise.toString();
    } catch { ctx.addIssue({ code: 'custom', path: ['price'], message: 'Enter a price in rupees, for example 1500 or 1500.50.' }); }
  }
  return { ...rest, price_paise };
});

export const profileInput = z.object({
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9-]{2,29}$/, '3–30 lowercase letters, numbers or hyphens.'),
  display_name: text(60).min(2, 'Enter your display name.'), bio: text(500).default(''),
  state: state.default(''), city: text(60).default(''), phone,
  show_call: z.boolean(), show_whatsapp: z.boolean(), enquiry_email: z.boolean(), marketing_consent: z.boolean(),
});

export const ticketInput = z.object({
  kind: z.enum(['contact', 'grievance', 'appeal', 'privacy']).default('contact'),
  name: text(100).min(1, 'Enter your name.'), email, subject: text(160).min(3, 'Enter a subject.'),
  message: text(5000).min(10, 'Write at least 10 characters.'),
});

export const uuid = z.uuid();
