# PRD — M1: Catalog (Browse, Search, Product Discovery)

**Status:** Draft for approval · **Owner:** CTO/PM · **Date:** 2026-07-19
**Milestone goal:** turn the foundation into a *browsable, searchable store* — the top of the funnel. Revenue still lands in M2 (Commerce Core); M1 makes the store worth checking out.

> Companion docs: [M1_IMPLEMENTATION_PLAN.md](M1_IMPLEMENTATION_PLAN.md) · [SEO_STRATEGY.md](SEO_STRATEGY.md) · [ANALYTICS_PLAN.md](ANALYTICS_PLAN.md). Design system: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), [COMPONENT_LIBRARY.md](COMPONENT_LIBRARY.md). Data principles: [DATABASE.md](DATABASE.md).

---

## 1. Goals

### Business goals
- Ship a catalog that makes Oren Shop feel **credible and premium** at first glance (trust is the #1 conversion lever in Nepal ecommerce).
- Maximize **product discovery** → get more visitors to a PDP with intent.
- Build an **SEO-crawlable** catalog so organic traffic compounds (cheapest acquisition channel long-term).
- Lay data/UX groundwork so **M2 checkout** converts.

### User goals
- Find a relevant product fast (search or browse), on a phone, on patchy 4G.
- Trust the product (real images, reviews, clear price in NPR, COD available).
- Understand availability, delivery time, and payment options *before* investing effort.

### Success metrics (targets for the launch quarter)
| Metric | Target | Why |
|---|---|---|
| Catalog → PDP rate (visitors reaching a product page) | ≥ 55% | Discovery working |
| PDP → Add-to-Cart rate | ≥ 8% | PDP persuasive |
| Search usage (sessions using search) | ≥ 30% | Search is the highest-intent path |
| Search → PDP click-through | ≥ 45% | Relevance working |
| Zero-result search rate | ≤ 8% | Coverage + typo tolerance |
| Bounce rate (category/PDP) | ≤ 45% | First impression holds |
| Mobile LCP (p75) | < 2.0s | Perf budget |
| Lighthouse A11y/BP/SEO | 100 | Non-negotiable |

### KPIs (ongoing)
Sessions → PDP views → ATC → (M2) orders. North-star for M1: **PDP views per session** and **search-assisted conversion** (search users convert ~2× browse-only — instrument from day one).

---

## 2. User Personas

| Persona | Context | Primary need | Design implication |
|---|---|---|---|
| **First-time visitor ("Is this legit?")** | Clicked an ad/Instagram link, never heard of Oren | Trust signals fast | Reviews, COD/secure badges, real photos, clear returns; no forced login to browse |
| **Returning customer ("Get me back to what I want")** | Bought before, knows the brand | Speed, recently viewed, reorder | Recently viewed, saved wishlist, fast search, persisted cart |
| **Mobile shopper (the default, ~90%)** | Phone, one-handed, 4G, data-conscious | Thumb-reachable, light pages, fast images | Sticky mobile add-to-cart, bottom-sheet filters, lazy images, minimal JS |
| **Power shopper ("Filter to exactly this")** | Comparing options, uses filters/sort heavily | Precise faceted filtering, compare | Rich filters synced to URL, sort, clear result counts, keyboard-friendly |

---

## 3. User Journey + Friction Audit

`Landing → Search/Category → Product → Add to Cart → Cart → (M2) Checkout`

| Stage | Friction risk | Improvement (this PRD) |
|---|---|---|
| **Landing** | Generic hero, no direction | Category shortcuts above the fold; featured + new arrivals; search prominent |
| **Search** | Slow, literal, dead-ends on typos | Debounced instant suggestions; `pg_trgm` typo tolerance; popular/recent searches; helpful zero-results |
| **Category (PLP)** | Endless scroll, lost place, filters hidden on mobile | Faceted filters (URL-synced), result count, sort; **paginated URLs + "Load more"** (SEO + control); scroll-restore on back |
| **Product (PDP)** | Doubt: is it in stock? when will it arrive? can I pay COD? | Inventory state, **delivery estimate**, COD/Khalti badges near the buy box; reviews; specs; related |
| **Add to Cart** | Silent success, unsure it worked | Toast + cart drawer opens; sticky mobile ATC; variant validation with inline hint |
| **Cart** | (built M0) surprise costs | Transparent totals (COD = no hidden fee); continue-shopping; recommendations |
| **Back navigation** | Loses scroll/filters | Preserve scroll + filter state via URL |

**Cross-cutting principle:** *never a dead end.* Every empty/error/zero-result state offers a next step.

---

## 4. Catalog Architecture

### Entities (map from `DATABASE.md`)
- **Category** — hierarchical (self-referential), the primary taxonomy. Drives nav + breadcrumbs + `/c/[...slug]`.
- **Collection** — curated, cross-category groupings (e.g. "Dashain Deals", "Under Rs 1,000"). Marketing-driven, `/collections/[slug]`.
- **Brand** — `/brands/[slug]` landing + a filter facet on PLPs.
- **Product / ProductVariant** — variant-level price/inventory (per data model).

### Browse mechanics (decisions)
| Concern | Decision | Rationale |
|---|---|---|
| **Filters** | Faceted (category, price range, brand, rating, attributes), **state in URL query** | Shareable, SSR-able, back-button safe, SEO-considered (see SEO doc for indexation rules) |
| **Sorting** | Relevance (default on search) · Newest · Price ↑/↓ · Rating · Popularity | Covers intent; popularity needs analytics (phase in) |
| **Pagination** | **Paginated URLs (`?page=n`) as the source of truth + a "Load more" button** | Beats pure infinite scroll: crawlable, restores position, reaches footer, respects data budgets. *Recommended.* |
| **Breadcrumbs** | Built from the category path; `BreadcrumbList` JSON-LD | Orientation + SEO |
| **SEO URLs** | `/c/[...slug]` (nested), `/p/[slug]`, `/collections/[slug]`, `/brands/[slug]`, `/search?q=` | Human + crawler friendly (see SEO doc) |

**Infinite scroll vs pagination — recommendation: hybrid (paginated URLs + Load more), NOT pure infinite scroll.** Pure infinite scroll hurts SEO (crawlers don't scroll), breaks the back button, and makes the footer unreachable — all bad for a Nepal-first, SEO-dependent, mobile store. The hybrid keeps the smooth "Load more" feel while every page has a real, indexable URL.

---

## 5. Product Page (PDP) — section by section

| Section | Content | Notes / states |
|---|---|---|
| **Breadcrumb** | Category path | JSON-LD |
| **Gallery** | Zoomable images, thumbnails, video | Priority-load main image (LCP); reserve aspect ratio (CLS 0) |
| **Title + rating** | Name, avg rating + count | Rating links to reviews |
| **Price** | `PriceDisplay` (paisa→NPR), sale + % off | Range for variant spread ("From Rs X") |
| **Variant selection** | Size/colour → resolves SKU | Disable unavailable combos; update price/stock/gallery on change |
| **Inventory** | In stock / low stock / sold out | Per selected variant; drives ATC state |
| **Delivery estimate** | "Delivery in 2–4 days in Kathmandu Valley; 3–7 days elsewhere" | Simple rule table by region for M1 (courier API later) |
| **COD availability** | "Cash on delivery available" badge | Nepal trust driver — prominent |
| **Payment badges** | Khalti (live), eSewa (soon) | Reassures pre-checkout |
| **Add to Cart** | Primary CTA + quantity | Sticky bar on mobile; success → toast + drawer |
| **Wishlist** | Save toggle | Auth-gated action (guest → prompt) |
| **Specifications** | Structured attributes table | Accordion on mobile |
| **Description** | Rich text (sanitized) | No raw HTML injection |
| **Reviews** | List + histogram + write (verified-purchase) | Full reviews land in M5; M1 shows read-only + summary |
| **Related products** | Same category/brand | `ProductCard` grid/carousel |
| **Recently viewed** | Client-tracked (localStorage) | Privacy-light, no PII |

> Reviews *writing* and verified-purchase logic are M5; M1 renders rating summary + any seeded reviews read-only. Flagged so scope stays honest.

---

## 6. Category Pages (PLP)

| Element | Design |
|---|---|
| **Filter sidebar (≥lg)** | Sticky rail: category tree, price range slider (NPR), brand, rating, attributes; live result count; "Clear all" |
| **Mobile filters (<lg)** | Bottom-sheet (`Sheet`) triggered by a "Filters" button showing active count; apply/clear |
| **Sorting** | `Select` (relevance/newest/price/rating) |
| **Pagination** | Paginated URLs + "Load more" (see §4) |
| **Header** | Breadcrumb, title, result count, active-filter chips (removable) |
| **Loading** | Skeleton product grid (no CLS) |
| **Empty (no products in category)** | `EmptyState` → browse siblings / popular |
| **No-results (filters too narrow)** | Explain + one-tap "clear filters" + show nearest matches |

---

## 7. Search Experience

**Engine:** Postgres full-text (`tsvector` + GIN) with **`pg_trgm` trigram similarity for typo tolerance** (per ADR-0005; Meilisearch later at scale). All queries parameterized (no injection).

| Feature | Design |
|---|---|
| **Instant search** | Debounced (~200ms) suggestions dropdown as you type |
| **Suggestions** | Matching products (thumb + name + price), matching categories |
| **Recent searches** | Client-stored (localStorage), clearable |
| **Popular searches** | Curated/seeded list in M1; analytics-driven later |
| **Typo tolerance** | `pg_trgm` similarity fallback when exact FTS is thin ("kettel" → "kettle") |
| **Zero results** | Never a dead end: "No results for X" + spelling suggestion + popular categories + browse-all |
| **Results page** | Reuses PLP grid + filters + sort; `?q=` in URL; `noindex` thin/empty result pages (SEO doc) |

---

## 8. SEO Strategy
Full plan in [SEO_STRATEGY.md](SEO_STRATEGY.md). M1 must ship: clean URL structure, per-page metadata + Open Graph, `Product` / `BreadcrumbList` / `ItemList` JSON-LD, canonical URLs, `sitemap.xml` (products/categories/collections), `robots.txt`, and internal linking (breadcrumbs, related, category interlinks). **Lighthouse SEO = 100 is a release gate.**

---

## 9. Performance Budget (M1 pages)

| Metric | Target (p75, mobile) | Tactics |
|---|---|---|
| **LCP** | < 2.0s | Priority-load hero/PDP main image; `next/image` + AVIF/WebP + `sharp`; SSR/ISR catalog pages; CDN |
| **INP** | < 200ms | Minimal client JS; Server Components default; debounce search; avoid heavy hydration |
| **CLS** | < 0.05 | Reserved image aspect ratios; skeletons match final size; no late-injected banners |
| **Initial JS (route)** | keep lean; justify every KB | Code-split gallery zoom, charts; tree-shake; RSC for data views |
| **Images** | responsive `sizes`, lazy below fold, priority LCP | Add `sharp` (TD-004); R2/CDN for media |
| **Caching** | ISR for catalog/PDP; cache product/category queries; revalidate on write; Redis in M6 | Fast TTFB (<300ms) |

Perf is a **release gate**, not a nice-to-have. If a business need trades against a target, flag it explicitly (per operating contract).

---

## 10. Analytics
Full event spec in [ANALYTICS_PLAN.md](ANALYTICS_PLAN.md). M1 instruments the discovery funnel: `product_viewed`, `search_performed`, `search_result_clicked`, `filter_applied`, `sort_changed`, `variant_selected`, `add_to_cart`, `wishlist_toggled`, `category_viewed`, `collection_viewed`, `zero_results`. PostHog; events typed via a single `track()` wrapper (one source of truth, no scattered string keys).

---

## 11. Acceptance Criteria (per page)

**Applies to every M1 page** — Functional · A11y (WCAG AA, keyboard, focus, SR labels, contrast) · Performance (budget §9) · Responsive (360/390/768/1024/1440) · Error state · Loading (skeleton) · Empty state.

- **Home:** hero (priority LCP image, 1 CTA), category shortcuts, featured + new arrivals grids, trust row. Loads < 2s; all four states; crawlable links.
- **Category/PLP:** filters (URL-synced) + sort + grid + pagination; result count; active-filter chips; skeleton/empty/no-results; canonical + `ItemList` JSON-LD.
- **PDP:** all §5 sections; variant change updates price/stock/gallery without full reload; sticky mobile ATC; `Product` + `BreadcrumbList` JSON-LD; out-of-stock and error states.
- **Search:** instant suggestions, results page (PLP-based), recent/popular, typo tolerance, zero-results recovery; input keyboard-accessible (combobox semantics).
- **Collection/Brand:** PLP-style listing with header/description; canonical; JSON-LD.

---

## 12. Risks
Logged in [RISKS.md](RISKS.md) (R-008…). Summary:

| Type | Risk | Mitigation |
|---|---|---|
| **Technical** | Postgres FTS relevance/typo quality below expectation | `pg_trgm` + weighted `tsvector`; define Meilisearch trigger; measure zero-result rate |
| **Technical** | Image pipeline/CLS regressions at scale | `sharp` + fixed aspect ratios; perf gate in CI (later) |
| **UX** | Filter complexity overwhelms mobile users | Bottom-sheet, sensible defaults, active-count, one-tap clear |
| **SEO** | Faceted URLs create crawl bloat / duplicate content | Canonical rules; index only whitelisted facets; `noindex` thin pages (SEO doc) |
| **Conversion** | Weak trust → high bounce (Nepal first-timers) | Reviews, COD/secure badges, real imagery, delivery clarity near buy box |
| **Data** | Thin catalog at launch feels empty | Seed meaningful categories/products; graceful empty states; "coming soon" collections |

---

## 13. Sprint Plan
Detailed batches, estimates, dependencies, and acceptance in [M1_IMPLEMENTATION_PLAN.md](M1_IMPLEMENTATION_PLAN.md). Summary sequence: **Data & seed → SEO/infra shell → Category/PLP → PDP → Search → Home → polish/perf/SEO gate.** Each batch is independently shippable behind the existing design system, and closes with the same Production Readiness Review used in M0.
