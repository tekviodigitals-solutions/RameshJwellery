# Test report

| Check | Result |
|---|---|
| TypeScript | `tsc --noEmit` passed. |
| Unit and route tests | 12 Vitest tests passed across pricing, CSV and route matching. |
| Vercel production-mode build | `VERCEL=1 npm run build` passed locally and emitted Vercel Build Output. |
| Browser, public | Chromium used an isolated fixture for the catalogue and API. Checked homepage and silver form at 360, 390, 768, 1024 and 1440 px, including no horizontal overflow. Guest callback submission, product search, saved favourites, product detail, image zoom with Escape, WhatsApp draft URL, showroom video response and sitemap passed. No message was sent. |
| Browser, admin | Mocked Supabase admin session at 390 px passed the dashboard, product pricing/stock save, appointment status and notes, and site content save flows. |
| PostgreSQL | PGlite applied the base schema and both prior SQL patches, then applied the new migration twice. Verified guest input validation and deduplication, anonymous and ordinary signed-in access restrictions, hidden drafts, private stock and buying rates, admin CRM updates, rate audit, tax arithmetic, override behaviour, hidden price mode and product audit. |
| Dependency audit | One existing moderate esbuild advisory in Drizzle tooling. No new application dependencies. |
| Full repository lint | Existing formatting errors and fast-refresh warnings remain in legacy auth and UI files. Lint excludes generated build folders. |

The fixture and PGlite tests do not verify hosted Supabase role grants, bucket configuration, SMS/email delivery, Vercel environment targeting, performance in the field or production backups. A full WCAG 2.2 AA audit was outside the completed browser checks.

## Baseline and preview screenshots

| Width | Baseline | Updated |
|---|---|---|
| 360 px | [Baseline](screenshots/baseline-360.jpg) | [Preview](screenshots/preview-360.jpg) |
| 768 px | [Baseline](screenshots/baseline-768.jpg) | [Preview](screenshots/preview-768.jpg) |
| 1440 px | [Baseline](screenshots/baseline-1440.jpg) | [Preview](screenshots/preview-1440.jpg) |

Both sets use sample listings and reduced-motion mode. Figures in screenshots are test data. No live changes were made for these checks.

## Preview configuration regression

Chromium reproduced the generic error page on a preview started without Supabase browser variables. After the fix, the homepage and catalogue-unavailable message rendered, and the product route showed a local recovery screen. A separate configured fixture continued to pass the storefront flow. This verifies the reproduced failure mode. The screenshot alone did not identify the hosted preview's configuration or exact failing route.
