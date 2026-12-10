# Editorial batches

Output from the Master Prompt (`/admin/ai-studio` → **Copy Master Prompt**), stored here
so a run can be reviewed before it is imported.

## `2026-12-09-batch.json`

| | |
| --- | --- |
| Run at | 2026-12-09 (prompt timestamp 2026-12-09T18:14:15Z) |
| Prompt version | default rules (no stored version), archive count 0 |
| Packages | 10 — two per category |
| Words | 4,844 across the ten `contentMarkdown` bodies |
| Sources | 30 across 28 distinct URLs |
| Schema check | `validateEditorialBatch` → `valid: true`, 0 issues, 0 warnings |
| Media | none — zero images is a permitted outcome, and generating art for drafts is wasted work |
| `internalLinkSlugs` | `[]` on every package, because the published archive is empty |

### Packages

| # | Category | Slug | Sources |
| --- | --- | --- | --- |
| 1 | ai-technology | `microsoft-frontier-model-release-halt-proposal` | 3 |
| 2 | ai-technology | `open-weight-models-token-share-versus-spend` | 3 |
| 3 | software-productivity | `ai-coding-agents-review-bottleneck-study` | 2 |
| 4 | software-productivity | `microsoft-agent-365-governance-ignite-2026` | 3 |
| 5 | entrepreneurship | `india-startup-funding-first-week-december-2026` | 3 |
| 6 | entrepreneurship | `cortex-datacenters-maharashtra-ai-campus` | 3 |
| 7 | marketing-ecommerce | `google-ads-pmax-image-extraction-default` | 3 |
| 8 | marketing-ecommerce | `agentic-commerce-checkout-ai-mode-meta-muse` | 3 |
| 9 | future-of-work | `public-sector-return-to-office-vermont-british-columbia` | 4 |
| 10 | future-of-work | `entry-level-jobs-ai-evidence-split` | 3 |

### How to import

1. Sign in at `/admin/login` and open **AI Publishing Studio**.
2. Paste the file's JSON into the import panel and submit.
3. The importer re-validates, writes all ten rows in one transaction as **drafts**, and
   returns a batch id. It never publishes.

### What has and has not been verified

- **Schema and heuristics** — checked with the repository's own validator; the bundle is
  accepted.
- **Three source URLs fetched and read in full**: Ars Technica (article 3), The Next Web
  (article 1), Moneycontrol (article 6). Their headlines, dates and figures match the
  claims in those packages.
- **The other 25 sources** come from search results whose titles, publishers and dates
  matched the cited claims, but the pages were not opened individually. Open each one
  during review before publishing.
- **No fact was inferred beyond its source.** Where two sources give different numbers for
  the same quantity (for example the Harvard study's October and November versions, or
  India's prior-week funding total), the article states both and attributes each.

Drafts are AI-written and require the owner's edit before publishing.
