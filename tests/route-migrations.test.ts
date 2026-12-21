import test from 'node:test';
import assert from 'node:assert/strict';
import { safeReturnPath } from '../lib/auth';
import { sellerDashboardRedirects } from '../lib/route-migrations';

const redirects = new Map(sellerDashboardRedirects.map((rule) => [rule.source, rule]));

test('maps every supported seller destination and keeps /admin outside the legacy matcher', () => {
  const expected: Record<string, string> = {
    '/dashboard': '/',
    '/dashboard/listings': '/my-listings',
    '/dashboard/listings/new': '/post-ad',
    '/dashboard/listings/:id/edit': '/my-listings/:id/edit',
    '/dashboard/listings/:id': '/my-listings?listingId=:id',
    '/dashboard/favourites': '/favourites',
    '/dashboard/enquiries': '/enquiries',
    '/dashboard/subscription': '/subscription',
    '/dashboard/billing': '/billing',
    '/dashboard/profile': '/profile',
    '/dashboard/settings': '/settings',
    '/dashboard/analytics': '/analytics',
    '/dashboard/notifications': '/settings',
    '/dashboard/support': '/help',
    '/dashboard/:path*': '/',
  };

  assert.deepEqual(Object.fromEntries([...redirects].map(([source, rule]) => [source, rule.destination])), expected);
  assert.ok(sellerDashboardRedirects.every((rule) => rule.permanent));
  assert.equal(sellerDashboardRedirects.at(-1)?.source, '/dashboard/:path*');
  assert.ok(!sellerDashboardRedirects.some((rule) => rule.source.startsWith('/admin')));
});

test('preserves a safe same-origin return path and query for the Post an Ad handoff', () => {
  assert.equal(safeReturnPath('/post-ad?step=2'), '/post-ad?step=2');
  assert.equal(safeReturnPath('/my-listings/abc/edit'), '/my-listings/abc/edit');
});

test('rejects absolute, protocol-relative, backslash and multiply encoded redirect bypasses', () => {
  for (const value of [
    'https://attacker.example/',
    '//attacker.example/path',
    '/\\\\attacker.example/path',
    '/%2f%2fattacker.example/path',
    '/%5c%5cattacker.example/path',
    '/%252f%252fattacker.example/path',
    '/%255c%255cattacker.example/path',
    '/%00',
    '/%252e%252e/private',
    '/%zz',
  ]) {
    assert.equal(safeReturnPath(value), '/', `should reject ${value}`);
  }
});
