# Database schema and rollout

The intended standalone project is `lhunflpnztrvwijyyckt`. Its actual migration history requires dashboard verification by Team Tekvio. Use that history over the dates in this repository.

| Object | Changes |
|---|---|
| `products` | Existing IDs and rows remain. New SKU, description, collection, video URL, publish status, availability, stock, feature and pricing columns. Existing rows default to published and availability defaults to enquire. |
| `metal_rates` | Existing singleton remains. Public API can read only selling rates, ID and timestamp. Admin-only `admin_store_rates()` returns all rate inputs. |
| `silver_inquiries` | Keeps existing customer and callback data. Adds request type, status, product reference and notes. Logged-in admin can update status/notes. |
| `storefront_content` | Public copy and media by content key. Only existing administrators may write. |
| `store_rate_history`, `store_product_audit` | Admin-readable audit records with actor ID, time, rate snapshot or changed product fields. |
| `product_inventory()`, `storefront_estimates(uuid[])` | Admin-only stock and raw pricing fields. Public estimates return published products and release breakdown data only for explicitly configured modes. |
| `submit_store_enquiry(...)` | Narrow guest RPC. Validates fields and ownership of product references, deduplicates exact repeat submissions and bounds hourly/short-window traffic. |

Apply the base Drizzle migrations in order only on an empty staging project, then `database/rates-and-callbacks.sql` and `database/storefront-operations.sql`. The prior `customer-accounts.sql` is only needed for the legacy Customers report and should be applied before the storefront operations migration if that report is wanted. Do not rerun seed data or apply production changes before approved cutover. The new SQL does not delete records. It changes public grants and replaces the direct enquiry write path, so deploy it in coordination with the new frontend.

A request starts as **new**, then an administrator may move it to **contacted**, **confirmed**, **completed** or **cancelled**. A requested date or time is unconfirmed until the showroom confirms it. Dates and times refer to Asia/Kolkata.
