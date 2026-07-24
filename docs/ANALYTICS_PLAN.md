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

## M2 events — cart, checkout, orders & email (shipped)
All typed in `features/analytics/events.ts` and fired via `track()`.

**Cart (M2-B1)**
| Event | When | Key props |
|---|---|---|
| `cart_viewed` | Drawer opened / cart page | `source` (drawer/page), `item_count` |
| `item_added` | Item added (server-confirmed) | `product_id`, `variant_id`, `quantity`, `source` |
| `item_removed` | Line removed | `variant_id`, `product_id?` |
| `quantity_changed` | Line quantity changed | `variant_id`, `quantity` |
| `cart_cleared` | Cart emptied | `item_count` |
| `coupon_attempted` | Coupon apply attempted (UI) | `code_length` (never the raw code) |

**Checkout (M2-B2)**
| Event | When | Key props |
|---|---|---|
| `checkout_started` | Cart → checkout | `item_count`, `subtotal_paisa` |
| `address_completed` | Address step done | `province` (coarse geo, not PII) |
| `shipping_selected` | Delivery step | `zone` (valley/outside_valley), `fee_paisa` |
| `payment_selected` | Method chosen | `method` (cod/khalti/esewa) |
| `payment_initiated` | Redirected to a gateway (Khalti) | `method`, `order_number` |
| `payment_completed` | COD accepted, or gateway payment verified (from the order landing) | `method` |
| `payment_failed` | Method unusable, or gateway payment failed/cancelled | `method`, `reason` |
| `order_created` | Order placed | `order_number`, `item_count`, `grand_total_paisa`, `payment_method` |
| `order_failed` | Order creation failed | `reason` |

**Orders & email (M2-B3)**
| Event | When | Key props |
|---|---|---|
| `order_confirmed` | Admin confirms | `order_number` |
| `order_shipped` | Admin ships | `order_number` |
| `order_delivered` | Admin marks delivered | `order_number` |
| `order_cancelled` | Admin/customer cancels | `order_number` |
| `email_sent` | A transactional email queued (client proxy from admin; server-side delivery pending the analytics adapter, TD-015) | `order_number`, `email_type` |
| `email_opened` | **Placeholder** — needs a tracking pixel + Resend webhook (TD-026) | `order_number`, `email_type` |

Note: `packed` / `out_for_delivery` / `processing` transitions send their email (except processing) but don't yet emit a distinct lifecycle analytics event — the four above cover the commercially-meaningful milestones.

Gateway (Khalti, M2-B4): `payment_initiated` fires on the redirect; `payment_completed`/`payment_failed` fire from the order landing page (`?payment=success|failed`) via a `TrackEvent` island (the settlement itself is server-side).

### Derived metrics / dashboards (M2)
- **Purchase funnel**: `checkout_started` → `address_completed` → `shipping_selected` → `payment_selected` → (`payment_initiated` for gateway) → `order_created` → `payment_completed` (drop-off per step; gateway drop-off between initiate and completed = abandoned payments).
- **Cart abandonment**: `item_added` vs `checkout_started` vs `order_created`.
- **Cancellation rate** (`order_cancelled` / `order_created`) and **fulfilment velocity** (created → shipped → delivered timings, from the audit log).
- **Email delivery/open** once Resend + webhooks are wired.

## Governance
- New event → add to the typed union + this doc in the same PR. Undocumented events are not allowed (keeps the taxonomy clean).
- Property naming: `snake_case`, ids/slugs not names, money in `_paisa`.
