# Deployment checklist

## Preview

- Confirm the Vercel preview environment targets staging, rather than the production Supabase project or Lovable. Use the browser request hostname as evidence.
- Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` to the matching staging URL and key. Optional `VITE_SITE_URL` controls canonical links, `VITE_WHATSAPP_NUMBER` controls the shop contact, and `VITE_SHOW_PRODUCT_PRICES` controls visible frontend estimates.
- Review the staging migration history and test `database/storefront-operations.sql` against a compatible copy. Verify storage restrictions, historic records and the existing admin account.
- Verify a guest enquiry is stored and visible only to admins, product pricing modes, audit history, draft visibility, media and CSV draft import. Use test contact data and leave WhatsApp drafts unsent.
- Confirm the exact address, opening hours, policies, 925 silver purity mapping, approved tax settings and approved Instagram thumbnails before publication.

## Production approval

- Obtain explicit Team Tekvio approval for the production migration and Vercel deployment.
- Confirm a recoverable backup, record row counts and verify the current deployment's backend target.
- Schedule the schema change together with activation of the compatible frontend. Old frontend calls select protected columns and perform direct enquiry inserts after cutover. Prefer a short, scheduled cutover window with a clear holding message for enquiries.
- Re-check the production build's backend hostname, catalog rendering, admin reads, rate permissions, guest submission controls and configured media. Do not send live test messages to customers.
