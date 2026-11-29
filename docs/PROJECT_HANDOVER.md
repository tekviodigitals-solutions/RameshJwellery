# Team Tekvio handover

This review branch extends the existing Vercel/TanStack/Supabase application. It keeps the familiar page and admin layouts, preserves the original logo, uses the requested tagline, links the approved Instagram handle and includes the supplied showroom video. Website areas are routed under `/explore/` to avoid expanding the primary menu. CRM requests share the existing inquiry table instead of introducing duplicate customer stores.

| # | Admin module | Review status |
|---|---|---|
| 1 | Business dashboard | Implemented with counts of new requests, pending appointments, open callbacks and available published products. Staging data check pending. |
| 2 | Product management | Implemented create/edit/duplicate/publish/archive and public product preview after publishing. Private draft preview is partial. |
| 3 | Categories and collections | Partial. Product-level names and filtering work. Hierarchy, ordering and collection media management are pending. |
| 4 | Inventory | Implemented editable stock and availability. Stock is private. Staging write check pending. |
| 5 | Rates | Implemented manual publish, calculator and audit history. Local SQL policy checks passed. |
| 6 | Pricing | Implemented numeric pricing, configurable tax, inclusive override and price visibility. Approve actual tax input values. |
| 7 | Media library | Partial. Validated product upload, URL previews, video URLs and staged photo preservation. Reusable library, server validation and reference-based deletion pending. |
| 8 | Homepage | Partial. Hero text/video, featured product flag and curated posts are editable. Section ordering and CTA settings are pending. |
| 9 | Page content | Implemented structured titles and body copy for the explore pages. Staging content writes pending. |
| 10 | CRM | Implemented request types, product references, status and notes. Timeline/assignment and notification automation pending. |
| 11 | Appointments | Implemented request, status, notes, confirmation and cancellation workflow. Slot availability and explicit rescheduling are pending. |
| 12 | Callbacks | Implemented preferences, queue filter, notes and status. Staff assignment is pending. |
| 13 | Custom jewellery | Implemented form and queue. Reference-image uploads await private storage. |
| 14 | Instagram | Implemented curated post/reel links and optional thumbnail fields. Approved post links and thumbnails are still needed. |
| 15 | SEO | Partial. Page metadata and canonical tags, robots rules, sitemap, shop structured data. Editable SEO fields and verified full address pending. |
| 16 | Analytics | Partial. Operational metrics and prior account activity. No storefront analytics provider configured. |
| 17 | Staff roles | Pending approved owner/staff identities, permission model and invite flow. Existing admin role stays in place. |
| 18 | Audit | Implemented rate and product audit. Permission change audit pending with staff work. |
| 19 | Bulk import/export | Implemented CSV preview, safe formula handling, duplicate rejection and draft import. Staging browser write pending. |
| 20 | Website settings | Partial. Public site content editable. Verified address/hours, policy settings and secure notification provider configuration pending. |

Email delivery needs an approved provider and recipient configuration. No live communication was sent. Availability and empty catalogue groups are based on supplied listings. Approve real Bridal, Coins, Silver and New Arrivals data, additional professional photos and craftsmanship videos before treating empty categories as complete. The supplied portrait reel is the default video for both the homepage hero and the showroom page. A saved video URL in Website Content overrides the default for its section. Photos and logo were preserved.

See [Admin Guide](ADMIN_GUIDE.md), [test report](TEST_REPORT.md), [deployment checklist](DEPLOYMENT_CHECKLIST.md) and [rollback plan](ROLLBACK_PLAN.md).
