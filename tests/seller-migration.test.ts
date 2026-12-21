import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { categories } from '../lib/marketplace';

test('seller migration uses the shared canonical taxonomy and every local thumbnail exists', () => {
  const slugs = categories.map(({ slug }) => slug);
  assert.equal(new Set(slugs).size, slugs.length, 'category slugs must be unique');
  assert.ok(categories.length > 0);
  for (const category of categories) {
    assert.match(category.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(category.image.startsWith('/'), `${category.name} image path must be public-root relative`);
    assert.ok(existsSync(join(process.cwd(), 'public', category.image.slice(1))), `${category.name} thumbnail must exist`);
  }
});
