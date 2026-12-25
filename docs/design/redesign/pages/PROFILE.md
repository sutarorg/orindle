# Page Design Spec — `/profile`

Route: `/profile`
Status: Implemented in `arena/8467a4bf-orindle`
Design authority: `docs/design/ORINDLE_DESIGN_SYSTEM.md`

## 1. Purpose & User Job
Allow an ORINDLE account holder to view how their public seller profile appears, edit their public identity and location, and manage private phone/contact options and enquiry email preferences with unmistakable privacy boundaries.

## 2. Real Data & Security Boundaries
- Guarded by `requireViewer('/profile')` and queried via `asViewer(viewer, ...)` under RLS `profiles_own` and `contacts_own`.
- Safe public fields (`public.profiles`): `username`, `display_name`, `bio`, `city`, `state`, `created_at`.
- Private fields (`public.private_contacts`): `phone`, `show_call`, `show_whatsapp`, `enquiry_email`, `marketing_consent`.
- Viewer email (`viewer.email`) is NEVER rendered in the public preview or exposed publicly.
- No avatar upload capability exists in the schema; the identity card renders a polished initials avatar calculated from `display_name` (or `username`).

## 3. Layout & Field Organization
- **Desktop (`>=960px`)**: Two-column workspace — left column (`320px`) holds the sticky Profile Identity & Live Public Preview card; right column holds the structured profile editor form. **Mobile (`<960px`)**: single-column flow with the identity summary card on top and full-width stacked field groups below.
- **Profile Identity & Live Public Preview Card**:
  - Initials avatar (Forest/Lime tokens), live preview of `display_name`, `@username`, `city, state` (if set), real `Member since {year}`, explicit list of what buyers can see vs private fields (`Your email is never shown publicly`), and `View public profile` link (`/seller/${username}`).
- **Form Sections** (all inputs have visible `<label>` elements — never placeholder-only labels):
  1. **Public profile** (`Public` badge): `Display name` (`display_name`, max 60), `Username` (`username`, max 30, `@` helper), `About you` (`bio`, max 500, live character counter).
  2. **Location** (`Public` badge): `State or union territory` (`state` select with `STATES`) and `City` (`city`, max 60) — side-by-side above 600px, stacked below 600px.
  3. **Contact preferences** (`Private unless you opt in` badge): explicit privacy callout, `Mobile number` (`phone`, `type="tel"`), and toggles `Let buyers call this number` (`show_call`) and `Let buyers message this number on WhatsApp` (`show_whatsapp`).
  4. **Enquiry notifications** (`Private` badge): `Email me when I receive an enquiry` (`enquiry_email`) and `Send me ORINDLE offers and news (optional)` (`marketing_consent`).
- **Save Action**: Single prominent lime `Save profile` button wired to existing `updateProfile` server action → `public.update_profile(jsonb)`. Prevents double submission, preserves user input after validation errors, and announces truthful pending/success/error feedback.
