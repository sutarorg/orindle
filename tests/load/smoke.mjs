// TEST ONLY. Local load smoke against the built app, embedded PostgreSQL and fake providers.
// It finds errors and gross slowness in the application; it says nothing about hosted capacity.
import { writeFileSync, mkdirSync } from 'node:fs';
import pg from 'pg';
import { startStack } from '../support/stack.mjs';

const LISTINGS = Number(process.env.LOAD_LISTINGS ?? 2000), CONCURRENCY = 20, REQUESTS = 400;
const stack = await startStack();
const db = new pg.Client(stack.databaseUrl);
try {
  await db.connect();
  const { rows: [seller] } = await db.query("insert into auth.users(email, email_confirmed_at) values ('load@example.test', now()) returning id");
  await db.query(`insert into public.listings(owner_id, slug, title, description, category_slug, price_paise, condition, state, city, city_slug, status, published_at, expires_at)
    select $1, 'synthetic-load-' || g, 'Synthetic load item ' || g, 'Synthetic fixture for the load smoke test.', 'furniture', g * 100, 'used', 'Maharashtra', 'Pune', 'pune', 'published', now() - g * interval '1 second', now() + interval '1 day'
    from generate_series(1, $2::int) g`, [seller.id, LISTINGS]);
  const results = [];
  for (const path of ['/', '/search?q=synthetic&city=Pune', '/search?sort=price-low&page=50', '/categories/furniture', '/listing/synthetic-load-1', '/api/health']) {
    const times = []; let errors = 0, next = 0;
    const started = Date.now();
    await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
      while (next++ < REQUESTS) {
        const at = performance.now();
        try { const r = await fetch(stack.base + path, { headers: { 'User-Agent': 'load-smoke' } }); await r.arrayBuffer(); if (!r.ok) errors++; } catch { errors++; }
        times.push(performance.now() - at);
      }
    }));
    times.sort((a, b) => a - b);
    const pick = (p) => Math.round(times[Math.min(times.length - 1, Math.floor(times.length * p))]);
    results.push({ path, requests: times.length, errors, p50: pick(0.5), p95: pick(0.95), p99: pick(0.99), perSecond: Math.round(times.length / ((Date.now() - started) / 1000)) });
  }
  console.table(results);
  mkdirSync('test-results', { recursive: true });
  writeFileSync('test-results/load.json', JSON.stringify({ listings: LISTINGS, concurrency: CONCURRENCY, results }, null, 2));
  if (results.some((r) => r.errors)) process.exitCode = 1;
} finally { await db.end(); await stack.stop(); }
