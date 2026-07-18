# M1 — Catalog: Implementation Plan

Batches for M1, each **independently shippable** behind the M0 design system and closed with the full **Production Readiness Review**. Complexity: S (½–1 day) · M (1–2 days) · L (3–5 days), solo dev.

> **Hard prerequisite:** M0 at 100% — including the **DB migration** (`pnpm db:up && pnpm db:migrate --name init && pnpm db:seed`) and Foundation Review approval. B1 cannot start without a live Postgres.

**Architecture guardrails (all batches):** data access lives in `src/features/catalog/server/*` (repositories) and maps Prisma → **domain types** (`src/domain/*`); components never import Prisma. Server Components by default; validate inputs (route handlers, search params) with **zod**. One `track()` analytics wrapper. Reuse existing UI/ecommerce/checkout components — build only what's new.

---

## M1-B1 — Data model finalize + seed + repositories
**Goal:** real catalog data flowing through domain types.
| Task | Cx | Notes |
|---|---|---|
| Finalize catalog schema (Category tree, Brand, Product, ProductVariant, ProductImage, Collection, InventoryMovement) | M | Extend v1 schema; indexes on slug, categoryId, price, `tsvector` |
| Seed script: categories (nested), brands, ~40–60 realistic products w/ variants + images | M | Believable Nepal catalog; images via R2 or seeded URLs |
| `features/catalog/server` repositories → map to `src/domain` types (Product, Category, …) | M | Boundary mapping; zod-validate outputs |
| Extend `src/domain`: `catalog.ts` (Product/Category/Brand/Collection contracts), `delivery.ts` (region→ETA rules), `inventory.ts` (variant availability) | M | Single source of truth |
**Depends:** M0-T4 migration live. **Acceptance:** seed runs; repositories return typed domain objects; unit tests on mappers + delivery/inventory logic.

## M1-B2 — SEO & media infra shell
**Goal:** every page can be metadata-complete and fast.
| Task | Cx | Notes |
|---|---|---|
| `sharp` install + `next/image` config for R2/CDN host (replaces picsum, TD-004/TD-009) | S | Prod image optimization |
| Metadata + Open Graph helpers (`generateMetadata` factories) | S | Per-page title/desc/OG |
| JSON-LD helpers: `Product`, `BreadcrumbList`, `ItemList`, `Organization` | M | Typed builders |
| `sitemap.xml` (products/categories/collections) + `robots.txt` + canonical util | M | Next metadata routes |
**Depends:** B1 (for sitemap data). **Acceptance:** Lighthouse SEO 100 on a sample page; valid structured data (Rich Results test); sitemap lists seeded entities.

## M1-B3 — Category / PLP
**Goal:** browse + filter + sort.
| Task | Cx | Notes |
|---|---|---|
| `/c/[...slug]` route (nested categories) + breadcrumb | M | ISR; category resolver |
| Faceted filters (category/price/brand/rating/attrs), **URL-query state** | L | zod-parsed searchParams; server-filtered |
| Sort control; pagination URLs + "Load more" | M | `?page=`, `?sort=` |
| Product grid (reuse `ProductCard`/`Grid`); skeleton/empty/no-results | S | states |
| `ItemList` JSON-LD; active-filter chips; scroll restore | S | |
**Depends:** B1, B2. **Acceptance:** filters/sort/pagination reflected in shareable URLs; all states; perf budget; a11y AA; JSON-LD valid.

## M1-B4 — Product Detail Page (PDP)
**Goal:** the persuasion surface.
| Task | Cx | Notes |
|---|---|---|
| `/p/[slug]` route + `generateMetadata` + `Product`/`BreadcrumbList` JSON-LD | M | ISR |
| Buy box: gallery + variant selection (SKU resolve) + price + inventory + qty + ATC | L | reuse ecommerce components; variant→stock/price/gallery updates |
| Delivery estimate + COD/Khalti badges (from `domain/delivery`, `domain/payment`) | S | Nepal trust block |
| Specs, description (sanitized), rating summary (read-only) | M | reviews-write is M5 |
| Related products + recently viewed (localStorage) | M | |
| Sticky mobile add-to-cart bar | S | |
**Depends:** B1, B2. **Acceptance:** variant change updates buy box without full reload; all states incl. out-of-stock; LCP < 2s; JSON-LD valid; a11y AA.

## M1-B5 — Search
**Goal:** highest-intent discovery path.
| Task | Cx | Notes |
|---|---|---|
| Search API (route handler): weighted `tsvector` + `pg_trgm` typo tolerance | L | parameterized; ranked; zod input |
| Instant suggestions (debounced) in `SearchBar` (products + categories) | M | combobox a11y; `search_performed` events |
| `/search` results page (reuse PLP grid/filters/sort) | M | `?q=`; `noindex` thin pages |
| Recent (localStorage) + popular (seeded) searches; zero-results recovery | M | never a dead end |
**Depends:** B1. **Acceptance:** relevant results; "kettel"→kettle works; zero-result rate measured; suggestions keyboard-navigable; injection-safe.

## M1-B6 — Home / Landing
**Goal:** credible, directional first impression.
| Task | Cx | Notes |
|---|---|---|
| Home composition: hero (priority LCP), category shortcuts, featured + new arrivals, trust row, newsletter | M | reuse components |
| Collections surface ("Dashain Deals" etc.) | S | `/collections/[slug]` listing |
**Depends:** B1, B3/B4 components. **Acceptance:** LCP < 2s; all links crawlable; responsive; a11y AA.

## M1-B7 — Polish, Performance & SEO gate
**Goal:** hit the budgets before calling M1 done.
| Task | Cx | Notes |
|---|---|---|
| Wire all analytics events (`ANALYTICS_PLAN.md`) via `track()` | M | verify in PostHog |
| ISR/caching pass; query caching; TTFB check | M | |
| Lighthouse pass (Perf 95+, A11y/BP/SEO 100) on Home/PLP/PDP/Search | M | release gate |
| A11y audit (keyboard + SR walkthrough of browse→PDP→ATC) | M | |
**Depends:** B3–B6. **Acceptance:** all budgets met or trade-offs documented; funnel events firing; green Lighthouse.

---

## Dependency graph
```
M0 (100%) ─► B1 ─┬─► B3 ─┐
                 ├─► B4 ─┼─► B6 ─► B7
                 └─► B5 ─┘
        B2 ─► (B3, B4, B6 for SEO/media)
```
B3, B4, B5 can proceed in parallel once B1+B2 land. B7 is the closing gate.

## Definition of Done (M1)
All 7 batches shipped through PRR · funnel instrumented · Lighthouse gates green · docs updated (ROADMAP/CHANGELOG/ADR/API/DATABASE) · a Foundation-style M1 review before M2.
