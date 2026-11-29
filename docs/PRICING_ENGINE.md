# Pricing and valuation

The store enters daily, buying and selling rates per gram. The public rate display and jewellery estimates use only the current store selling rate. Publication stores the administrator ID and database timestamp. No external market rate service is used.

For the migrated catalogue, PostgreSQL numeric arithmetic calculates metal value as net weight in grams times the purity-specific published selling rate, rounded to paise. It adds the product making charge and optional additional charge. If a product has an explicitly approved tax percentage, the database multiplies the subtotal by one plus the tax percentage divided by 100 and rounds to paise. A blank tax field produces a labelled pre-tax estimate. A configured final override is tax-inclusive and takes precedence over the formula. An enquire-only setting always hides the result, including overrides. No price is returned for unpublished products.

Admin selects estimate only, full breakdown, expandable breakdown or enquire only. The public RPC strips the breakdown in estimate-only and enquire-only modes. The global `VITE_SHOW_PRODUCT_PRICES=false` flag hides cards in the frontend. Set per-product enquire-only mode to suppress estimates at the API.

On the legacy schema, the frontend uses the existing product inputs and a shared paise/milligram estimator. Any missing or invalid rate yields an enquiry state. The public calculator estimates raw metal value and excludes making charges, GST and exchange terms. Exact tax rules and silver purity labels need Team Tekvio confirmation before production publication.
