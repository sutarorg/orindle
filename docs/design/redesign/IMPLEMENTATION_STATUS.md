# Seller experience redesign — implementation status

Branch: `arena/354c6580-orindle` (from `a1c0c8e`). Honest scope record. "Done" means implemented and checked by the listed gates,
not merely rendered.

| Brief section | Status | Evidence / gap |
|---|---|---|
| §5.2 Desktop signed-in header (icons, no "My account" text, profile menu in order) | Done (code) | `components/account-navigation.tsx`, `components/site.tsx`. Keyboard arrows, Escape, outside click. Not screenshot-verified signed in. |
| §5.3 Mobile fixed five-item bottom bar + profile sheet | Done (code) | `app/navigation.css` (≤680px), safe-area padding, body padding so content and footer are not covered. Not device-tested. |
| §5.4 No repeated account nav row | Done | `AccountShell` no longer renders the row; `lib/account-menu.ts` single source. |
| §5.2 Inquiries badge from real data | Done | `app/layout.tsx` counts `enquiries.status = 'new'` for the viewer; zero hides the badge. |
| §6.1 My Listings four groups | Done | `lib/listing-groups.ts`, `app/my-listings/page.tsx`; real counts; actions unchanged. |
| §9.1 Pointer focus box removed, keyboard ring kept | Done (code) | `components/focus-mode.tsx` + `[data-input=pointer]` rules. Needs manual Tab/Enter check. |
| §6.2 Inquiries page redesign | Not started | |
| §6.3 Favourites, §6.4 Profile, §6.5 Subscription, §6.6 Billing, §6.7 Analytics charts, §6.8 Settings | Not started | Existing pages keep their current layout. |
| §7 Post an Ad category-first wizard | Not started | Current form unchanged. |
| §8 Checkout root cause | Partially diagnosed | See `docs/repair/CHECKOUT_FAILURE_ROOT_CAUSE.md`. Needs owner decisions. |
| §3.2 Provider decision | Blocked on owner | Dodo: no written approval. Razorpay: gate state to confirm. |
| §12 Viewport matrix, axe, 200% zoom screenshots | Not done | Gates run: typecheck, lint (0 errors, 4 pre-existing warnings), unit 24/24, build, e2e 13/13. |
| Page design specs under docs/design/redesign and manifest update | Partial | Research record and this status file only. Per-page specs not written. |

Gates run on this slice: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e` (all green).
