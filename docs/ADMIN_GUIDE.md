# Owner guide

Use the existing Admin login. Existing accounts and role assignments stay in Supabase. The storefront accepts guest requests, so customers do not need to register to contact the store.

- **Rates** shows all three sets of rates and the pricing impact calculator. Verify each selling rate before saving. Rate history displays publication time and administrator ID.
- **Products & Photos** adds and edits listings, duplicates existing listings as drafts, sets category/collection labels, SKU, stock and availability, and archives rather than permanently deleting old listings. Use the pricing fieldset for weight, making charges, approved tax, visibility or a tax-inclusive override. Publish only reviewed listings. Drafts and archived listings are hidden from public reads.
- **Product CSV** exports catalogue columns and previews imports with row errors. Import creates new drafts in one submission. Duplicate SKUs are rejected. Supply an approved HTTPS image URL or an existing local asset pointer.
- **Enquiries** groups product, silver, callback, appointment, exchange and custom requests in one queue. Filter by request type, then add internal notes and change status after contacting the customer. Confirm a visit explicitly before setting Confirmed.
- **Website Content** edits featured landing content and supported pages using structured title, copy and media fields. Set hero/showroom video URLs to approved media. For Instagram slots, paste an approved post or reel link and optionally an image you own.
- **Customers** retains the historical account activity feature if its existing SQL function is present. Guest enquiries appear under Enquiries.

The staff provisioning, SMTP configuration and reusable media library are pending. Continue using existing authorized administrator accounts until owner and staff identities and permission boundaries have been approved and tested.
