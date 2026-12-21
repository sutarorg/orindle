import test from 'node:test';
import assert from 'node:assert/strict';
import { formatINR, moneyToJSON, parseRupees, PREMIUM_MONTHLY_PRICE } from '../lib/billing/money';
import { billingUnavailable } from '../lib/billing/provider';

test('parses decimal rupees to exact integer paise', () => {
  assert.deepEqual(parseRupees('499'), { amountMinor: 49_900n, currency: 'INR' });
  assert.deepEqual(parseRupees('0.5'), { amountMinor: 50n, currency: 'INR' });
  assert.deepEqual(parseRupees('-0.09'), { amountMinor: -9n, currency: 'INR' });
});

test('rejects ambiguous, over-precision, exponent, and formatted input', () => {
  for (const value of ['1.001', '1e2', '01', '₹499', 'NaN', '']) {
    assert.throws(() => parseRupees(value), RangeError, value);
  }
});

test('billing remains fail-closed without a configured and approved provider', () => {
  assert.deepEqual(billingUnavailable(), {
    status: 'unavailable',
    reason: 'provider_not_configured',
  });
  assert.deepEqual(billingUnavailable('provider_eligibility_unconfirmed'), {
    status: 'unavailable',
    reason: 'provider_eligibility_unconfirmed',
  });
});

test('formats minor units without floating point and serializes safely', () => {
  assert.equal(formatINR(PREMIUM_MONTHLY_PRICE), '₹499.00');
  assert.equal(formatINR(parseRupees('1234567.08')), '₹12,34,567.08');
  assert.equal(formatINR(parseRupees('-0.09')), '-₹0.09');
  assert.deepEqual(moneyToJSON(PREMIUM_MONTHLY_PRICE), {
    amountMinor: '49900',
    currency: 'INR',
  });
});
