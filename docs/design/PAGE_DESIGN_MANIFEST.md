# ORINDLE Public Stage — Page Design Manifest

This stage covers 17 public routes. Each listed route has a separate design specification following the 18-part template. Dynamic routes have explicit empty/unavailable behavior until a real data source exists.

| File | Route | Page | Current state |
|---|---|---|---|
| [HOME_DESIGN.md](pages/HOME_DESIGN.md) | `/` | Homepage | Implemented; listings empty |
| [CATEGORIES_INDEX_DESIGN.md](pages/CATEGORIES_INDEX_DESIGN.md) | `/categories` | Categories index | Implemented; starter taxonomy |
| [CATEGORY_DETAIL_DESIGN.md](pages/CATEGORY_DETAIL_DESIGN.md) | `/categories/[slug]` | Category detail | Implemented; listings empty |
| [SEARCH_DESIGN.md](pages/SEARCH_DESIGN.md) | `/search` | Search results | Implemented; URL filters; no data |
| [LISTING_DETAIL_DESIGN.md](pages/LISTING_DETAIL_DESIGN.md) | `/listing/[slug]` | Listing detail | Implemented; unavailable state |
| [SELLER_PROFILE_DESIGN.md](pages/SELLER_PROFILE_DESIGN.md) | `/seller/[username]` | Seller profile | Implemented; unavailable state |
| [PRICING_DESIGN.md](pages/PRICING_DESIGN.md) | `/pricing` | Pricing | Implemented; exact product contract |
| [HOW_IT_WORKS_DESIGN.md](pages/HOW_IT_WORKS_DESIGN.md) | `/how-it-works` | How it works | Implemented |
| [GUIDES_INDEX_DESIGN.md](pages/GUIDES_INDEX_DESIGN.md) | `/guides` | Guides index | Implemented; empty until CMS content |
| [GUIDE_DETAIL_DESIGN.md](pages/GUIDE_DETAIL_DESIGN.md) | `/guides/[slug]` | Guide detail | Implemented; unpublished state |
| [ABOUT_DESIGN.md](pages/ABOUT_DESIGN.md) | `/about` | About | Implemented; verified facts only |
| [HELP_DESIGN.md](pages/HELP_DESIGN.md) | `/help` | Help centre | Implemented; searchable local FAQ |
| [SAFETY_TIPS_DESIGN.md](pages/SAFETY_TIPS_DESIGN.md) | `/safety-tips` | Safety tips | Implemented; no guarantee claims |
| [CONTACT_DESIGN.md](pages/CONTACT_DESIGN.md) | `/contact` | Contact | Implemented; endpoint honestly unavailable |
| [SAVED_LISTINGS_DESIGN.md](pages/SAVED_LISTINGS_DESIGN.md) | `/saved` | Saved listings | Implemented; auth unavailable |
| [CITY_LANDING_DESIGN.md](pages/CITY_LANDING_DESIGN.md) | `/locations/[city]` | City landing | Implemented; no inventory/noindex |
| [CITY_CATEGORY_LANDING_DESIGN.md](pages/CITY_CATEGORY_LANDING_DESIGN.md) | `/locations/[city]/[category]` | City/category landing | Implemented; no inventory/noindex |

## Included design governance
- [`ORINDLE_DESIGN_SYSTEM.md`](ORINDLE_DESIGN_SYSTEM.md) operationalizes the supplied skill.
- [`ORINDAL_DESIGN_SKILL_SOURCE.md`](ORINDAL_DESIGN_SKILL_SOURCE.md) preserves the original attached source.
- [`DESIGN_RESEARCH_INDEX.md`](DESIGN_RESEARCH_INDEX.md) records research reviewed and application.
- [`components/COMPONENT_CATALOG.md`](components/COMPONENT_CATALOG.md) describes shared implementation primitives.
- [`PAGE_DESIGN_TEMPLATE.md`](PAGE_DESIGN_TEMPLATE.md) is the required 18-section format.

- `pages/NOT_FOUND_DESIGN.md` — shared unknown-route recovery view (`app/not-found.tsx`), an additional system page outside the 17 user-facing route families.
