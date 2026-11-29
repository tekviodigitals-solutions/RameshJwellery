# Implementation plan

1. Audit the current checkout, compare it with GitHub main and record the existing production backend and viewport baseline.
2. Reuse the storefront components and admin navigation. Add public product and collection routes, direct product actions and local favourites.
3. Prepare additive SQL for a validated guest request endpoint, inventory and publication fields, content, rate history and CRM workflows. Validate in isolation before production approval.
4. Connect catalog and operational admin controls to Supabase, using the current admin authorization model.
5. Record the remaining Owner/Staff permission migration, verified commercial rules, media availability, notifications and production prerequisites in the handover.
6. Run build, type, pricing, SQL-policy and responsive checks. Push a review branch only.
