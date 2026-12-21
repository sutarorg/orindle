/** Integer-minor-unit money for ORINDLE's INR-only subscription ledger. */
export type Currency = 'INR';

export interface Money {
  /** Integer paise. Never use floating point for persisted or compared money. */
  amountMinor: bigint;
  currency: Currency;
}

const INR_DECIMAL = /^(-?)(0|[1-9]\d*)(?:\.(\d{1,2}))?$/;

/** Parse a plain decimal rupee amount without rounding or binary floating point. */
export function parseRupees(input: string): Money {
  const match = INR_DECIMAL.exec(input.trim());
  if (!match) throw new RangeError('Amount must be a plain INR decimal with at most two paise digits.');

  const [, sign, rupees, fraction = ''] = match;
  const paise = BigInt(rupees) * 100n + BigInt(fraction.padEnd(2, '0') || '0');
  return { amountMinor: sign === '-' ? -paise : paise, currency: 'INR' };
}

/** Format integer paise as INR without converting the ledger value to Number. */
export function formatINR(money: Money): string {
  if (money.currency !== 'INR') throw new RangeError('Unsupported currency.');
  const negative = money.amountMinor < 0n;
  const absolute = negative ? -money.amountMinor : money.amountMinor;
  const rupees = absolute / 100n;
  const paise = (absolute % 100n).toString().padStart(2, '0');
  const whole = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
    useGrouping: true,
  }).format(rupees);
  return `${negative ? '-' : ''}₹${whole}.${paise}`;
}

export const PREMIUM_MONTHLY_PRICE: Money = Object.freeze({
  amountMinor: 49_900n,
  currency: 'INR',
});

export function moneyToJSON(money: Money): { amountMinor: string; currency: Currency } {
  return { amountMinor: money.amountMinor.toString(), currency: money.currency };
}
