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

## Project rules

- Store-wide switches (WhatsApp number, prices/availability visibility, prescription mode, delivery/pickup/payment) live in `src/config/store.ts`; pages read them so owner decisions never require page rebuilds.
- Catalogue = `src/data/catalogo-importado.json` only (output of the `/importar-catalogo` CSV validator); no hard-coded seed products. Product photos are CDN asset pointers. No backend yet — keep catalogue data static until Cloud is requested.
- Product cards show only image, name and a button labelled exactly "Adicionar ao carrinho" (owner spec); price/brand/badges live on the product page and cart only.
- Cart and "last order" persist in localStorage (`src/lib/cart.tsx`), read only after hydration to avoid SSR mismatches; cart is per-browser only (never server/shared) so visitors can't see each other's orders, and tabs sync via the `storage` event.
- Cart mutations are pure functions in `src/lib/order.ts` (add/merge, set qty, remove, sanitize stored data); the WhatsApp link is rebuilt from the current cart inside the click handler so the message never lags the UI. Covered by `src/test/cart-whatsapp.test.ts` (scenarios A–H).
- Search is a local fuzzy matcher (`src/lib/search.ts`) over name, brand, category, SKU and keywords; keep it dependency-free.
- Business rules (WhatsApp message, subtotal, prescription gating, CSV validation, search tolerance) are covered by `src/test/store-rules.test.ts`; update tests when rules change.
- Favourites and recently viewed are per-browser localStorage id lists (`src/lib/personal.tsx`, pure helpers in `src/lib/shortlist.ts`, tested in `src/test/personal-lists.test.ts`), resolved against the live catalogue so unpublished products disappear automatically.
- Home-screen install is manifest-only (`public/manifest.webmanifest` + icons); no service worker, so previews never serve stale caches.
