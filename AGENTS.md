<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Keep client-uploaded product photos and the transparent company logo in CDN asset pointers; preserve full product framing so jewelry details remain visible.
- Product prices are computed client-side from `metal_rates` (single row) via `src/lib/pricing.ts`; never store prices on products, so a rate change reprices everything instantly.
- Admin login maps the admin name to a synthetic `<name>@srs.local` account; public sign-up is disabled and admin access is the `admin` role in `user_roles`.
- Product photos upload to the private `product-images` bucket (public buckets are blocked) and are stored as long-lived signed URLs.
- Storefront mobile navigation uses an accessible expandable menu with section anchors; keep phone layouts min-width-safe and form text at least 16px to prevent keyboard zoom.
