# Page Design Spec — `/settings`

Route: `/settings`
Status: Implemented in `arena/8467a4bf-orindle`
Design authority: `docs/design/ORINDLE_DESIGN_SYSTEM.md`

## 1. Purpose & User Job
Provide a calm, deliberate account settings centre where an authenticated user can update sign-in security (email, password), manage personal data and privacy requests, review profile visibility, sign out cleanly, and — only with explicit confirmation — deactivate their account.

## 2. Preserved Server Actions & Privacy Rules
- Guarded by `requireViewer('/settings')` and `public.my_consent_state()` via `asViewer`.
- Owner's current email (`viewer.email`) is displayed ONLY to the authenticated owner here; never exposed publicly.
- Preserves exact existing server actions, field names, and validation:
  - `acceptPolicy` (`version`, required `consent` checkbox) — shown when an approved policy version is unaccepted.
  - `changeEmail` (`email` labelled `New email address`, `password` labelled `Current password`, button `Change email`).
  - `updatePassword` (`password` labelled `New password` minLength 10, `confirm` labelled `Confirm new password`, button `Change password`).
  - `/api/account/export` (`Download my data (JSON)`).
  - `requestPrivacy` (`request` select `correction|deletion`, `message` textarea, button `Send request`).
  - `deactivateAccount` (`confirm` input `DEACTIVATE`, explicit confirmation dialog).
  - `signOut` (standalone `<form action={signOut}>`, never nested inside another form).
- Links to `/profile` (`Edit profile and contact visibility`) without duplicating the full profile editor.

## 3. Layout & Accessibility
- **Compact workspace header**: Title `Settings`, concise explanation, and authenticated owner identity strip (`Signed in as {viewer.email}` with `Private` badge).
- **In-page section index**: 4 compact anchor jump links (`Security`, `Privacy & data`, `Session`, `Danger zone`).
- **Grouped Section Cards** (single column below tablet; balanced 2-column sub-cards only for Email & Password at `>=900px`):
  1. **Pending Legal Notice** (conditional when `current_version && !accepted`): clear alert card linking to `/terms` and `/privacy` with required checkbox and `Accept` action.
  2. **Profile & Contact Visibility Shortcut**: concise card linking to `/profile`.
  3. **Account & Security (`#security`)**: Email address card + Password card with visible labels, helper copy, preserved input on recoverable error, double-submit prevention, and `role="status"` / `role="alert"` messages.
  4. **Privacy & Your Data (`#privacy-data`)**: Data JSON export row, Correction/Deletion request form, and plain-language consent/policy notice links (`/terms`, `/privacy`, `/cookies`, `/refund-policy`).
  5. **Session (`#session`)**: Dedicated standalone `Sign out` card.
  6. **Danger Zone (`#danger-zone`)**: Visually separated danger-bordered card listing exact deactivation consequences (live listings paused, pending reviews returned to drafts, contact details hidden, signed out, support required to reactivate), typed `DEACTIVATE` input, and accessible confirmation dialog (`role="dialog"`, `aria-modal="true"`, Escape cancellation, focus restoration) before calling `deactivateAccount`.
