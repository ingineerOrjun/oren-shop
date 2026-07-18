# Analytics Plan — Oren Shop (M1 Catalog)

**Tool:** PostHog (product analytics; EU/self-host option later for data residency). **Principle:** one typed `track()` wrapper (`src/lib/analytics.ts`) — a discriminated union of event names + payloads. No raw string event keys scattered across components (single source of truth; renames are type-checked).

## Architecture
- `track(event)` — typed; no-ops until consent + initialized. Client events via the wrapper; sensitive/authoritative events (orders, in M2) also server-side for reliability.
- **No PII in properties** (no names/phones/emails/addresses). Use ids/slugs. Money as paisa (integer) for consistency with the domain.
- Consent-aware (Nepal has no strict regime yet, but build privacy-first: gate on a consent flag).
- Every event carries context automatically: `path`, `referrer`, `device` (mobile/desktop), `session_id`.

## Funnel (M1 discovery)
`page/category_viewed → search_performed → search_result_clicked → product_viewed → variant_selected → add_to_cart → (M2) checkout_started → order_placed`

## Event catalog

| Event | When | Key properties |
|---|---|---|
| `category_viewed` | PLP render | `category_slug`, `result_count`, `page` |
| `collection_viewed` | Collection render | `collection_slug`, `result_count` |
| `product_viewed` | PDP render | `product_id`, `slug`, `price_paisa`, `in_stock`, `category_slug`, `brand_slug` |
| `search_performed` | Query submitted/debounced | `query_length`, `has_results`, `result_count` (never log raw PII; raw query optional + sanitized) |
| `search_result_clicked` | Suggestion/result click | `query_length`, `position`, `product_id` |
| `zero_results` | Search returns 0 | `query_length` |
| `filter_applied` | Facet changed | `category_slug`, `filter_type` (brand/price/rating/attr), `value_count` |
| `sort_changed` | Sort changed | `category_slug`, `sort` |
| `load_more` | Load-more / page nav | `category_slug`, `page` |
| `variant_selected` | Variant option chosen | `product_id`, `option_name`, `option_value`, `available` |
| `add_to_cart` | ATC success | `product_id`, `variant_id`, `quantity`, `price_paisa`, `source` (pdp/card/quick-add) |
| `add_to_cart_blocked` | ATC blocked | `product_id`, `reason` (no_variant/out_of_stock) |
| `wishlist_toggled` | Wishlist on/off | `product_id`, `active` |
| `recently_viewed_click` | Recently-viewed click | `product_id`, `position` |

## Derived metrics / dashboards (M1)
- **Discovery funnel** conversion at each step; **search-assisted vs browse-only** conversion (validate the ~2× hypothesis).
- **Zero-result rate** (search quality; triggers `pg_trgm`/Meilisearch decisions).
- **Filter/sort usage** (which facets matter → invest there).
- **PDP → ATC rate** by category/source; **ATC-blocked reasons** (UX fixes).
- **Top search terms with zero results** → catalog gaps (merchandising input).
- Core Web Vitals (via PostHog web vitals / separate RUM) tied to conversion.

## Non-goals (M1)
Revenue/checkout events (`checkout_started`, `payment_selected`, `order_placed`, COD-confirmation, RTO) are **M2** — defined here as the funnel's continuation so the schema is designed end-to-end now.

## Governance
- New event → add to the typed union + this doc in the same PR. Undocumented events are not allowed (keeps the taxonomy clean).
- Property naming: `snake_case`, ids/slugs not names, money in `_paisa`.
