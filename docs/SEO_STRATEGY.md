# SEO Strategy — Oren Shop (M1 Catalog)

Organic search is the cheapest durable acquisition channel. The catalog must be crawlable, structured, and fast from launch. **Lighthouse SEO = 100 is a release gate.**

## 1. URL structure
Clean, human- and crawler-readable, lowercase, hyphenated, stable slugs.

| Type | Pattern | Example |
|---|---|---|
| Home | `/` | `/` |
| Category (nested) | `/c/[...slug]` | `/c/electronics/audio` |
| Product | `/p/[slug]` | `/p/wireless-earbuds-pro` |
| Collection | `/collections/[slug]` | `/collections/dashain-deals` |
| Brand | `/brands/[slug]` | `/brands/oren-basics` |
| Search | `/search?q=` | `/search?q=earbuds` |

Rules: slug is the canonical identifier; never expose DB ids in URLs; changing a slug issues a 301 to the new one (slug history table later). No trailing slashes; no uppercase.

## 2. Metadata
Per-page `generateMetadata` (Next App Router). Every indexable page has a unique `<title>` (≤ ~60 chars) and `meta description` (≤ ~155 chars).
- **Product:** `"{name} — {brand} | Oren Shop"`, desc from a trimmed product summary + price/COD hook.
- **Category:** `"{Category} in Nepal | Oren Shop"`, desc describes the range + delivery/COD.
- **Home:** brand + value prop (COD, NPR, fast delivery).

## 3. Open Graph / Twitter
OG on every page: `og:title`, `og:description`, `og:image` (product primary image, 1200×630 via `next/image`/`sharp`), `og:type` (`website`/`product`), `og:url` (canonical), `og:site_name`. `twitter:card = summary_large_image`. Good OG drives Facebook/Instagram/Messenger shares — major in Nepal.

## 4. Structured data (JSON-LD)
Typed builders in `src/features/catalog` (or `src/lib/seo`). Validate against Rich Results.
- **Product** — name, image, description, `brand`, `sku`, `aggregateRating` (when reviews exist), `offers` (`priceCurrency: "NPR"`, `price` from paisa→rupees, `availability`, `priceValidUntil`).
- **BreadcrumbList** — on category + product pages.
- **ItemList** — on PLP/collection (product positions).
- **Organization** / **WebSite** — global (logo, name; `SearchAction` sitelinks search box).

> Only emit `aggregateRating`/`review` markup backed by real reviews (M5) — never fake it (manual-action risk).

## 5. Canonical URLs
Every page self-references a canonical. Faceted/paginated variants canonicalize per the rules below. Search result pages: `noindex, follow`.

## 6. Faceted navigation — indexation rules (prevents crawl bloat)
Filter combinations explode; uncontrolled they create duplicate/thin pages and waste crawl budget.
- **Index (self-canonical):** clean category pages `/c/...`, collections, brands, and a **small whitelist** of high-value single facets (e.g. `?brand=`) if they map to real demand.
- **`noindex, follow`:** multi-facet combinations, price ranges, sort variations, and search results.
- **Canonicalize** paginated pages to themselves (`?page=2` is its own canonical, **not** collapsed to page 1) so deep products stay discoverable; use `rel=prev/next` semantics via sequential linking.
- Keep filter state in query params (not path) so canonical logic is simple and crawlers see one clean path.

## 7. Sitemap & robots
- **`sitemap.xml`** (Next metadata route) — all indexable products, categories, collections, brands, with `lastmod`; split/index-sitemap when > 50k URLs.
- **`robots.txt`** — allow crawl; disallow `/search`, `/cart`, `/checkout`, `/account`, `/api`; reference the sitemap.

## 8. Internal linking
- Breadcrumbs (every category/product) — hierarchy + link equity.
- Related products (PDP) + category interlinks + collection cross-links.
- Footer links to top categories/collections.
- Home → category shortcuts. Goal: no orphan products; every product reachable within ~3 clicks of home.

## 9. Performance = SEO
Core Web Vitals are ranking signals: LCP < 2.0s, INP < 200ms, CLS < 0.05 (see PRD §9). ISR/SSR for catalog; `next/image`; CDN. Mobile-first indexing — the mobile experience *is* the SEO experience.

## 10. Release gate
No M1 page ships without: unique title/description, canonical, valid JSON-LD, OG image, and Lighthouse SEO 100. Verified in the B7 gate.
