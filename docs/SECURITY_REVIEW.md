# Security review

The staging SQL checks the existing admin role inside sensitive database functions. PostgreSQL privileges and RLS protect customer enquiries, draft products, private inventory, detailed pricing and audit history. Guest submissions use a validated function, cannot read customer records and cannot assign internal statuses. The browser contains only a publishable backend key. Passwords, provider keys and live customer records were excluded from test and source artifacts.

Image upload UI allows JPG, PNG and WebP with signature and size checks. This is client-side defense. Before enabling uploads in production, verify the existing private `product-images` bucket, add bucket MIME and size restrictions and verify the storage policies with a real staging project. The current design uses signed catalogue URLs and keeps existing media references. A managed public catalogue bucket, server-side content validation and audited media deletion remain follow-up work. Customer reference uploads are blocked until private storage controls are in place.

Guest submission caps use a transaction lock and request counts. They provide basic protection with no additional infrastructure. They do not identify IPs or block a sustained traffic flood. Confirm production abuse protection and provider limits before public rollout. Existing Team Tekvio and store account permissions must be reviewed in Supabase. No staff account was created.

Bun audit found one pre-existing moderate advisory for esbuild in the Drizzle development loader (GHSA-67mh-4wv8-2f99). No dependency was added. Keep the development service bound to loopback, then update or replace the affected loader as a separately validated tooling change.
