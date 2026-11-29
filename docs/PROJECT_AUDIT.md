# Ramesh Jewellery project audit

Baseline is GitHub main at `815c5ab`. The current site is TanStack Start, React, Tailwind and Radix with TanStack Query, Supabase Auth, PostgREST, Storage and Realtime. Nitro emits Vercel Build Output. We retained the emerald and cream tokens, Cormorant/Montserrat, original logo, route and admin layout.

| Area | Baseline readiness | Evidence |
|---|---|---|
| Frontend | Partial | Homepage, live catalog, calculator and silver form exist. Products linked to WhatsApp only after phone sign-in. Collection, product, legacy and showroom pages were missing. |
| Admin | Partial | Admin route checks `has_role`. Rates, product creation/deletion, silver requests and customer activity exist. No editing, publication, inventory, CRM workflow, CMS or granular staff permissions. |
| Backend | Partial | Version-controlled base schema and customer/callback patches exist. A read-only inspection of the published JS found the Lovable origin, while the brief specifies standalone project `lhunflpnztrvwijyyckt`. No dashboard credentials were available to confirm its schema, backups or policies. |
| Security | Needs review | Existing database grants allow raw commercial fields to be selected, guest inquiry insertion relies on legacy policies, and storage references can outlive their permissions. Existing RLS restricts inquiry reads to admins. |
| Performance | Partial | Image dimensions and lazy loading exist. Hero autoplay initially ignored reduced motion until hydration and had no pause control. No field Core Web Vitals measurements. |
| SEO | Partial | Homepage metadata exists. Missing catalogue/product URLs, sitemap and confirmed canonical business data. |
| Overall | Preview only | Production data migration, backup state, hosting bindings and rollout require independent verification. |

Reproduce the baseline by checking out `815c5ab` and running Vite with the database URL/key or an isolated fixture. Chromium baseline screenshots at 360, 768 and 1440 px were captured with sample catalogue data. No horizontal overflow was observed at those widths. Production was inspected using public GET requests and no records were written. The public Lovable settings endpoint returned HTTP 403 from the workspace and its configuration remains unverified.

Top priorities are to remove the customer login dependency safely, keep guest inserts private and bounded, and make missing rates explicit. Then extend the existing public and admin surfaces. Exact shop address, opening hours, approved exchange terms, tax treatment, SMTP and staff identities were unavailable.
