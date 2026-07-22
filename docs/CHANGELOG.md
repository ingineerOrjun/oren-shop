# Changelog

All notable changes to Oren Shop. Format based on [Keep a Changelog](https://keepachangelog.com/); project uses [Semantic Versioning](https://semver.org/) once released.

## [Unreleased]

### Added
- **M2-B2 — Checkout** — new `features/checkout` ([ADR-0010](ADR/0010-checkout-order-transaction.md)): the first revenue flow (Review → Address → Delivery → Payment → Order → Confirmation). **Server-authoritative**: the request carries only `{ address, paymentMethod, idempotencyKey }` — prices, shipping, and totals are all computed server-side (tampering impossible by construction). **One interactive transaction** converts cart → order: snapshot `Order` + `OrderItem`s → **atomic conditional stock decrement** (the oversell guard) → `InventoryMovement` ledger (SALE) → `Payment` → clear cart; any failure rolls back. **Resolves R-006 / TD-018** (never oversell — verified in `scripts/checkout-smoke.ts`). **Idempotency** via unique `Payment.idempotencyKey` (repeated key → same order, no duplicate). **Payment provider abstraction** — `CODProvider` (full, launch method) + `KhaltiProvider` (stub that fails fast before any order). **Shipping provider** — flat-rate by zone (Kathmandu Valley Rs 100 / outside Rs 150), reusing the catalog's valley + ETA logic. Nepal-first **address form** (province Select, mobile validation) with zod shared client/server. **Guest order access** via an httpOnly cookie (no order-number enumeration; verified 404 for non-owned). New routes: `POST /api/checkout`, `/checkout`, `/order/[orderNumber]` confirmation. Analytics: `address_completed`, `shipping_selected`, `payment_selected`, `payment_completed`, `payment_failed`, `order_created`, `order_failed`. 362 tests (+40); PRR passed; browser-verified (full flow, COD order Rs 8,099, cart cleared, httpOnly order cookie, access-control 404, light/dark, mobile/desktop, no console/hydration errors). No schema change — the M0 order/payment/inventory models already fit.

### Changed
- Cart `CheckoutButton` now navigates to `/checkout` (closing the mini-cart) instead of the B1 "coming soon" placeholder.
- `catalog` exports `isValleyDistrict` (extracted from `estimateDelivery`) so checkout shipping and delivery ETAs share one valley source of truth.

### Added
- **M2-B1 — Cart Foundation** — new `features/cart` ([ADR-0009](ADR/0009-cart-foundation.md)): a production-grade shopping cart. Pure domain **operations** (`addLine`/`removeLine`/`changeLineQuantity`/`validateQuantity`/`mergeLines`/`validateInventory`/`countItems`) over the existing `CartLine`/`computeCartTotals` single source of truth; **CartRepository** (the only Prisma consumer — create/get/add/update/remove/clear/validateStock/mergeGuestIntoUser, verified live via `scripts/cart-smoke.ts`); a server **service** tying guest session + repo + totals into one payload. **REST API** (`GET/POST/PATCH/DELETE /api/cart`, `DELETE /api/cart/item`) — every write zod-validated, standard `{ ok, data }` envelope, prices/stock always recomputed server-side (client sends only variant id + quantity). **Guest cart** via an **httpOnly** `oren_cart` cookie (JS-invisible, verified); future user-ownership + merge built in. **Client**: `CartProvider`/`useCart` with **optimistic updates**, server reconciliation, and revert-on-error. **UI**: header `CartTrigger` (live badge), accessible mini-cart **drawer** (Sheet), `/cart` **page** (editable lines, subtotal, coupon UI, suggested products, recently-viewed), reusing the M0 design-system `CartItem`/`QuantitySelector`/`EmptyState`/`CouponInput`. PDP add-to-cart now persists to the real cart (resolves TD-012 on PDP). Analytics: `cart_viewed`/`item_added`/`item_removed`/`quantity_changed`/`cart_cleared`/`coupon_attempted`/`checkout_started` via `track()`. 322 tests (+55); PRR passed (lint/typecheck/build/tests); browser-verified (add → persist → quantity → remove; light/dark; mobile/desktop; httpOnly cookie; no console/hydration errors).

### Changed
- `RecentlyViewed` now accepts an optional `current` (read-only mode) so it can render on the cart page without recording a product; PDP usage unchanged.
- Header cart action is now the live `CartTrigger` (badge from cart context + opens the drawer); the static `cartCount` prop was removed.

### Added
- **M1-B7 — Polish, Analytics, QA & Release Readiness (M1 COMPLETE)** — new `features/analytics` ([ADR-0008](ADR/0008-provider-agnostic-analytics.md)): one typed `track()` API over a discriminated-union event catalog (no scattered string names), provider-agnostic `AnalyticsAdapter` (PostHog/GA4/Segment plug-in point; default = inspectable `window` buffer, no PII/network), and three **RSC-safe** emission primitives — `TrackEvent` (view islands), `TrackedLink`, and `TrackedGrid` (one delegated listener per grid; cards stay server components). All 20 M1 events (product/category views, add-to-cart intent, variant, wishlist, related/recently-viewed clicks, filters/sort/pagination, search performed/clicked/suggestion/zero-results) flow through `track()` and were **verified firing end-to-end in a real browser**. **Security:** baseline security headers on every response (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS) via `next.config` (strict CSP deferred — TD-014). **A11y:** disabled pagination controls now render non-interactive `<span>`s (no keyboard nav to page 0/N+1). 267 tests; PRR passed (lint/typecheck/build/tests, 0 skipped); browser QA (Home/PDP/Search, light+dark, mobile+desktop) clean — no console/hydration errors. Caught & fixed a real RSC-boundary bug (function passed to a client component) during browser QA.

### Added
- **Component library — Batch 7 (Profile)** — `Avatar` (image + initials fallback), `StatusBadge` (order status → tone), `Timeline` (order trail), `OrderCard`, `ProfileCard`, plus `src/domain/order.ts` (status flow + `buildOrderTimeline`) and `src/domain/user.ts`. **Completes the component library (all 7 batches).** 202 tests; PRR passed; verified light + dark.

### Added
- **M1-B6 — Performance & Core Web Vitals** — new `features/performance`: `cachedQuery` (Next data cache wrapper, single caching primitive), `REVALIDATE`/`CACHE_TAGS` constants, documented `RENDER_POLICIES`. Catalog repository reads now cached (dedupe page+metadata, persist cross-request) — **warm TTFB ~40 ms** (vs 2.7 s cold). Real lean **Home** (text hero for instant LCP, category shortcuts, cached new-arrivals) replaces the demo; demos moved to `/dev/ui` (noindex). New `/products` listing (reuses PLP filters/sort/pagination). `ProductCard` + `CatalogProductGrid` converted to **server components** with an isolated wishlist client island (card CTA → PDP link) — large hydration reduction on all catalog pages. 265 tests; PRR passed.

### Changed
- `ProductCard` is now a server component (props reduced to `product`/`priority`); interim wishlist behavior lives in the `CardWishlistButton` island.

### Added
- **M1-B5 — SEO & Discoverability** — new `features/seo` (single home for SEO): centralized metadata builders (`generateProduct/Category/Collection/Static/Search Metadata`), consolidated + extended structured-data (`Organization`, `WebSite`+`SearchAction`, `Product`+`AggregateOffer`+placeholder-safe `AggregateRating`, `BreadcrumbList`, `ItemList`, `CollectionPage`), filter-aware canonical/robots policy. Dynamic `/sitemap.xml` (from repositories; 25 products + 14 categories with priority/lastmod/changefreq) and `/robots.txt`. Global Org/Website JSON-LD + `metadataBase` in the root layout. Routes refactored to the builders (no duplicated metadata). Added `sharp` + AVIF/WebP (resolves TD-004). 259 tests; PRR passed; verified sitemap/robots/JSON-LD/canonical/image-optimization in browser.

### Added
- **M1-B4 — Search** — new `features/search`: Postgres full-text (weighted `tsvector`) + `pg_trgm` `word_similarity` typo/prefix tolerance + `ILIKE` substring, **injection-safe** parameterized `Prisma.sql`; ranking in search, product mapping delegated to catalog (`listByIds`). `GET /api/search/suggest` (zod-validated). Header **autocomplete** (debounced, recent + popular searches, full keyboard/combobox a11y). `/search` results page (reuses catalog grid, `noindex`, zero-results recovery). `pg_trgm` migration + trigram index. 242 tests; PRR passed; verified light/dark (typo, prefix, zero-results).

### Added
- **M1-B3 — Product Detail Page** — `/p/[slug]` conversion-optimized PDP: gallery (priority LCP), **instant variant→SKU resolution** (`findVariant`/`isOptionValueAvailable` domain logic) driving reactive price/stock with unavailable combos disabled, quantity clamped to stock, delivery estimate + COD/Khalti/eSewa trust block directly above the CTA, sticky mobile add-to-cart, description/details, reviews placeholder, related products, and `RecentlyViewed` (localStorage via `useSyncExternalStore`). `Product` + `BreadcrumbList` JSON-LD. 234 tests; PRR passed; verified light/dark.

### Added
- **M1-B2 — Category Pages** — `/c/[...slug]` PLP (SSR): category-subtree resolution + breadcrumb ancestry, faceted filters (brand/price/in-stock) and sort (newest/price) synced to the URL, SSR pagination, active-filter chips, mobile filters sheet, skeleton/empty/no-results states, `ItemList` + `BreadcrumbList` JSON-LD (via safe `<JsonLd>`). **Resolves TD-011** — denormalized `minPriceInPaisa`/`minCompareAtPaisa`/`inStock` on Product (`recomputeProductAggregates`) enable price sort/filter without loading variants. 227 tests; PRR passed; verified light/dark/mobile.

### Added
- **M1-B1 — Catalog Foundation** — feature-driven modular monolith (ADR-0007). New `src/features/catalog` (domain contracts, `pricing`/`delivery` logic, `product`/`category`/`brand` repositories mapping Prisma→domain, zod query validation, barrel) and `src/features/inventory` (availability logic). Catalog-index migration (category PLP, listing, price). Seed extended: 6 brands, 25 products, 55 variants, 34 images, inventory movements. Repositories verified live (`scripts/catalog-smoke.ts`). Repositories are the only Prisma consumers. 224 tests; PRR passed.
- **M1 Phase 0 — DB infrastructure verified** — initial Prisma migration (`init`) applied + seeded; verification script (`pnpm db:verify`) confirms 27 tables, 28 PK / 36 FK / 46 unique indexes (87 total), Prisma client relation + self-relation queries. Documented in `DB_VERIFICATION.md`. Prisma Studio validated sample data.

### Fixed
- `prisma/seed.ts` now loads `.env` (`import "dotenv/config"`) — it previously connected with no password when run standalone.

### Added
- **Error monitoring (M0-T9)** — `@sentry/nextjs` wired for server, edge, and client via `instrumentation.ts` / `instrumentation-client.ts` + `withSentryConfig`, with `onRequestError`/`onRouterTransitionStart` hooks. Gated on `SENTRY_DSN` (no-op until set). Resolves TD-006.
- **CI pipeline (M0-T8)** — GitHub Actions `ci.yml` runs install (frozen lockfile) → lint → type-check → unit/a11y tests → production build on every push/PR to main/master. `packageManager` pinned. Resolves TD-001.
- **Environment validation (M0-T7)** — `src/lib/env.ts` (zod-validated server env, typed `env`), validated at boot via `src/instrumentation.ts`. `db.ts` now uses `env.DATABASE_URL`. Resolves TD-005, TD-008.

### Fixed
- `Button` `asChild` now forwards a single child to Radix `Slot` (the conditional loading spinner previously broke `asChild` usage).
- `Avatar` no longer sets `aria-label` on a role-less span — uses `role="img"` for the initials fallback and `alt` for the image (WCAG).

### Added
- **Domain layer (`src/domain/*`)** — API-first, backend-agnostic contracts + business logic as the single source of truth: `cart` (`CartLine`, `computeCartTotals`), `coupon` (`computeCouponDiscount`), `payment` (`PAYMENT_METHODS`, COD-first), `address` (`formatAddress`). Fully unit-tested.
- **Component library — Batch 6 (Checkout)** — `CartItem`, `CartSummary`, `CouponInput`, `OrderSummary`, `CheckoutStepper`, `PaymentMethodCard`, `AddressCard`, plus a shared `TotalsBreakdown`. All consume domain types/functions (no duplicated money math). 183 tests; PRR passed; verified light + dark.

- **Component library — Batch 5 (Ecommerce)** — `PriceDisplay` (paisa→NPR, sale + SR announcement), `Rating` (fractional stars), `StockBadge`, `DiscountBadge`, `QuantitySelector` (spinbutton, clamped), `VariantSelector` (radiogroups, unavailable disabled), `AddToCartButton` (async pending + sold-out), `WishlistButton` (aria-pressed), `ProductCard`, `ProductGallery` (tablist thumbnails). New `src/lib/money.ts` utility (`formatNPR` with Nepali lakh grouping + cached formatters, `discountPercent`, conversions). 148 tests; PRR passed; verified light + dark.

- **Component library — Batch 4 (Feedback)** — `Badge`, `Alert` (polite/assertive by variant), `Toast` (sonner, themed), `Dialog` (modal), `Sheet` (edge drawer), `Tooltip` (Radix), `Skeleton`, `Spinner`, `EmptyState`, `ErrorState`. `Toaster` + `TooltipProvider` mounted in the root layout. New deps evaluated against the 1M-users + dependency checklist: `sonner`, `@radix-ui/react-tooltip` (both client-only, tree-shakeable, actively maintained). 103 tests passing; PRR passed; verified light + dark.

### Changed
- `MobileNav` refactored onto the new shared `Sheet` — removes duplicated drawer overlay/content logic (DRY).

- **Component library — Batch 3 (Forms)** — `Input`, `Textarea`, `Label`, `Field` (accessible label/description/error wiring, `role="alert"`, auto `aria-describedby`/`aria-invalid`), `Select`, `Checkbox`, `RadioGroup`, `Switch` (Radix-based). State-library-agnostic (no react-hook-form yet). Production Readiness Review gate introduced and passed (build/types/lint/tests/a11y/visual). 78 tests passing.

### Changed
- `ThemeToggle` reworked to drive icons via the `.dark` class instead of a mount-guard effect — removes a hydration edge case and satisfies `react-hooks/set-state-in-effect`.

- **Component library — Batch 2 (Navigation)** — `Header` (sticky, responsive, cart badge), `Navigation` (active-aware links), `MobileNav` (Radix Dialog drawer, focus-trapped), `SearchBar` (self-navigating, clearable), `Breadcrumb` (aria-current), `Footer` (trust row + link columns). Wired into the app shell via `src/config/nav.ts`; `tw-animate-css` added for drawer/overlay motion. Verified in light + dark. 54 tests passing.
- **Component library — Batch 1 (Layout primitives)** — `Container`, `Section`, `Stack`, `Grid` (responsive columns), `Divider` (horizontal/vertical/labeled). All `cva` + `forwardRef` + `asChild`, token-only, mobile-first. Test harness expanded with `jest-axe`; 31 unit + a11y tests passing.
- **Design system (implementation, part 1)** — token layer in `globals.css` (light/dark CSS variables mapped to Tailwind 4 `@theme`: color, radius, elevation, motion), Inter via `next/font`, class-based dark mode (`next-themes`) + accessible theme toggle, `cn()` util, `components.json` for shadcn, and the **Button** primitive (6 variants, sizes, loading/disabled). CTA resolved to `#C2410C` + white (AA 5.1:1). Verified in-browser in both themes. A `/` style-reference page renders the tokens.
- **Design system foundation (docs)** — `DESIGN_SYSTEM.md` (principles, OKLCH color, Inter type scale, 8px spacing, radius, elevation, Lucide icons, motion), `UI_GUIDELINES.md` (accessibility, performance, responsive, page templates, voice), `COMPONENT_LIBRARY.md` (primitive + ecommerce component contracts). Direction: Quiet Premium Minimalism, brand orange `#F97316`. Implementation pending approval.
- **Data model v1** — Prisma 7 schema (25 models): RBAC (roles/permissions), catalog with attribute-based variants, append-only inventory ledger, orders/payments (COD + Khalti), Nepal-native addresses, reviews, coupons, audit log. Uses the `pg` driver adapter, a hot-reload-safe DB singleton (`src/server/db.ts`), an idempotent seed, and a docker-compose Postgres.
- Next.js 16 application scaffold (App Router, TypeScript strict, Tailwind 4, Turbopack, `src/`).
- Reproducible pnpm setup with approved native builds (`sharp`, `unrs-resolver`).
- Engineering operating contract (`CLAUDE.md`) enforced every session.
- Documentation system: `ROADMAP`, `ARCHITECTURE`, `ADR/` (0001–0005), `API`, `DATABASE`, `TECH_DEBT`, `RISKS`, `DECISIONS`, `CONTRIBUTING`, `DEPLOYMENT`, `CHANGELOG`.
- Git repository initialized.
