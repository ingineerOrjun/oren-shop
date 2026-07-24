# Decision Log

Chronological one-line record of significant decisions. Deep ones link to an ADR.

| Date | Decision | Rationale / Link |
|------|----------|------------------|
| 2026-07-18 | Launch market: **Nepal-first** (NPR/paisa, COD-first, Khalti, mobile) | [ADR-0004](ADR/0004-nepal-first-commerce.md) |
| 2026-07-18 | **Marketplace-ready schema, single-vendor UI** | [ADR-0003](ADR/0003-marketplace-ready-schema.md) |
| 2026-07-18 | **Next.js full-stack monolith** (no separate NestJS) | [ADR-0001](ADR/0001-monolith-over-nestjs.md) |
| 2026-07-18 | Auth: **Better Auth** (not Clerk) | [ADR-0002](ADR/0002-better-auth-over-clerk.md) |
| 2026-07-18 | Search: **Postgres FTS** first, Meilisearch later | [ADR-0005](ADR/0005-postgres-fts-first.md) |
| 2026-07-18 | Package manager **pnpm**; native builds via `allowBuilds:` map | pnpm 11 config change |
| 2026-07-18 | **Money as integers (paisa)**, **variant-level inventory + movement ledger** | Database principles |
| 2026-07-18 | RBAC via **Role + Permission tables**; **attribute-based variants**; **tax fields present, 0% until VAT** | Data model v1 forks |
| 2026-07-18 | **Prisma 7 + pg driver adapter** (`@prisma/adapter-pg`); runtime connection string | Prisma 7 default; edge-ready |
| 2026-07-18 | **Design system**: Quiet Premium Minimalism · brand orange `#F97316` · Inter · OKLCH tokens · Lucide | [ADR-0006](ADR/0006-design-system-foundation.md) |
| 2026-07-18 | **Form primitives are state-library-agnostic** — `Field` wires a11y (label/desc/error) without react-hook-form; RHF + zod resolver added later at form-heavy features (checkout/auth) | Keeps primitives reusable; avoids an unnecessary dep now |
| 2026-07-18 | **Money display**: `formatNPR` renders paisa as `Rs` with South-Asian lakh grouping (`en-IN`), decimals only when non-zero; formatters cached | Nepal-native number format; hot-path perf at scale |
| 2026-07-19 | **API-first domain layer** (`src/domain/*`): stable UI contracts + single-source business logic (cart totals, coupon, payment, address); components never couple to Prisma or recompute money | Backend can evolve independently; no duplicated calculations |
| 2026-07-19 | **Feature-driven modular monolith** (`src/features/*`); repositories are the only Prisma consumers; deps flow UI→domain→infra | [ADR-0007](ADR/0007-feature-driven-modular-monolith.md) |
| 2026-07-19 | Catalog listing: **hybrid pagination (paginated URLs + Load more)**, not infinite scroll; price sort/filter built in B2 | SEO + control (PRD) |
| 2026-07-19 | **Search**: Postgres weighted `tsvector` + `pg_trgm` `word_similarity` (typo/prefix) + `ILIKE` substring; parameterized (injection-safe); Meilisearch later | ADR-0005; no search cluster for a small catalog |
| 2026-07-19 | **SEO centralized in `features/seo`**; filter-aware canonical (facets→clean base, pagination self-canonical) + `noindex` on faceted PLPs; `sharp` for AVIF/WebP | SEO_STRATEGY §5–6; crawl-budget + LCP |
| 2026-07-19 | **Perf: cache catalog repo reads** (`unstable_cache` via `features/performance`) + **server-render Home/`/products` dynamically over cached data** (force-dynamic → CI-safe, near-static TTFB); ProductCard/grid → server + wishlist island | Warm TTFB ~40 ms; scales to 1M without per-request DB hits; documented in `RENDER_POLICIES` |
| 2026-07-19 | **Provider-agnostic analytics** (`features/analytics`): one typed `track()` over a discriminated-union event catalog; `AnalyticsAdapter` seam (default = `window` buffer, no PII); RSC-safe islands (`TrackEvent`/`TrackedLink`/`TrackedGrid` — serializable seeds, never functions across the boundary) | [ADR-0008](ADR/0008-provider-agnostic-analytics.md); decouple call-sites from any vendor; keep catalog server-rendered |
| 2026-07-19 | **Baseline security headers** on every response (`X-Content-Type-Options`, `X-Frame-Options=SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, HSTS) via `next.config`; **strict CSP deferred to M2** (needs nonce coordination with Next runtime + Sentry) | Cheap defense-in-depth now; CSP needs care to avoid breakage (TD-014) |
| 2026-07-19 | **M1 COMPLETE** — storefront & discovery (catalog, PLP, PDP, search, SEO, performance, analytics) shipped and reviewed | [M1_FINAL_REVIEW.md](M1_FINAL_REVIEW.md) |
| 2026-07-19 | **Cart is server-authoritative + guest-first** (`features/cart`): wire carries only variant id + qty; prices/stock/totals recomputed server-side; `CartItem` stores no price; guest cart via **httpOnly** cookie; optimistic `useCart` reconciles with the server; **no stock reservation yet** (checkout, M2-B2) | [ADR-0009](ADR/0009-cart-foundation.md); anti-tampering + guest→user continuity; reservation belongs with the payment transaction |
| 2026-07-19 | **Checkout = one server transaction with an atomic oversell guard** (`features/checkout`): request carries only address + method + idempotency key; cart→order conversion (snapshot → conditional stock decrement → ledger → payment → clear cart) is one interactive transaction; idempotency via unique `Payment.idempotencyKey`; **payment + shipping are provider abstractions** (COD live, Khalti stub fails fast) | [ADR-0010](ADR/0010-checkout-order-transaction.md); closes oversell (R-006/TD-018) + duplicate-order + price-tampering; gateway-ready |
| 2026-07-19 | **Guest order access via httpOnly cookie** (order numbers this browser created) — prevents enumerating others' orders; logged-in owner authorized later (M3) | No accounts yet; must still protect address/phone on the confirmation |
| 2026-07-24 | **Order lifecycle = a pure state machine** (9 statuses; `features/orders/domain`) validated on every write; **cancel restores stock, refund doesn't**; transitions audited via `AuditLog`; timeline derived from it | [ADR-0011](ADR/0011-order-lifecycle-emails-admin.md); no invalid transitions, inventory always consistent, history from the ledger of truth |
| 2026-07-24 | **Transactional email**: provider abstraction (Resend + log fallback) + non-blocking queue + React Email templates; **no duplicate emails** via `OrderEmail @@unique([orderId,type])` + SENT dedup; checkout never blocks on email | [ADR-0011](ADR/0011-order-lifecycle-emails-admin.md); reliable, gateway-swappable, decoupled from the request path |
| 2026-07-24 | **Admin = shared-secret gate** (`ADMIN_ACCESS_TOKEN`, httpOnly cookie; dev fallback; prod fail-closed) — a foundation until Better Auth RBAC (M3) | No auth system yet; unblocks safe admin order management now (RBAC tables already exist) |
| 2026-07-24 | **Checkout captures a required email** (`Order.shipToEmail`) so transactional emails can be sent | Post-purchase confidence needs a contactable email; guest phone alone isn't enough |
