import test from 'node:test';
import assert from 'node:assert/strict';
import { cities } from '../lib/marketplace';
import { guides } from '../lib/guides';
import { policyDocuments } from '../lib/policies';

test('the shared location selector includes the requested additional cities', () => {
  for (const city of ['Ahmedabad', 'Kolkata', 'Jaipur']) assert.ok(cities.includes(city));
});

test('the guides index has at least three unique, fully described articles', () => {
  assert.ok(guides.length >= 3);
  assert.equal(new Set(guides.map((guide) => guide.slug)).size, guides.length);
  for (const guide of guides) {
    assert.ok(guide.title.trim());
    assert.ok(guide.summary.trim());
    assert.ok(guide.sections.length > 0);
  }
});

test('all requested policy pages have content and the refund rule is explicit', () => {
  const routes = ['terms', 'privacy', 'cookies', 'refund-policy', 'prohibited-items', 'community-guidelines', 'grievance'];
  for (const route of routes) {
    assert.ok(policyDocuments[route], `missing policy: ${route}`);
    assert.ok(policyDocuments[route].sections.length > 0, `empty policy: ${route}`);
  }
  const refundText = policyDocuments['refund-policy'].sections.flatMap((section) => section.paragraphs ?? []).join(' ');
  assert.match(refundText, /No refunds are allowed/);
});
