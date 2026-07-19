# Oren Shop — Foundation Review (M0)

**Date:** 2026-07-19 · **Reviewer:** CTO/Architect · **Scope:** M0 Foundation completeness and readiness to begin M1 (Catalog).
**Verdict:** **GO to M1, with one condition** (live DB migration verification). Overall Production Readiness Score: **90/100** *(foundation readiness — the product is intentionally not yet launchable; that is M1–M2 work).*

---

## Executive Summary
- **Overall assessment:** The foundation is **exceptionally solid for M0**. A complete, accessible, tested design system + component library (~55 components), a clean **API-first domain layer** with single-source business logic, validated config, CI, and error monitoring — all behind a disciplined Production Readiness Review on every commit.
- **Architecture maturity:** High. Clear layering (`domain` → `features/server` → `components`), ADR-documented decisions, marketplace-ready schema, monolith with defined extraction paths. The one unexercised layer is `features/*/server` (no data access built yet — that's M1).
- **Engineering quality:** High. TypeScript strict (no `any`), ESLint clean, DRY enforced (money/cart/coupon computed in exactly one place), OSS-quality component APIs, 207 passing tests.
- **Production readiness:** **Foundation-ready, not launch-ready** — by design. No customer-facing pages, auth, payments, or persistence-backed flows yet (M1–M3). What exists is production-grade.

---

## Component Library
- **Inventory (~55 components):** Layout (Container, Section, Stack, Grid, Divider) · Navigation (Header, Navigation, MobileNav, SearchBar, Breadcrumb, Footer) · Forms (Input, Textarea, Label, Field, Select, Checkbox, RadioGroup, Switch) · Feedback (Badge, Alert, Toast, Dialog, Sheet, Tooltip, Skeleton, Spinner, EmptyState, ErrorState) · Ecommerce (ProductCard, ProductGallery, PriceDisplay, Rating, StockBadge, DiscountBadge, QuantitySelector, VariantSelector, AddToCartButton, WishlistButton) · Checkout (CartItem, CartSummary, CouponInput, OrderSummary, CheckoutStepper, PaymentMethodCard, AddressCard, TotalsBreakdown) · Profile (Avatar, ProfileCard, OrderCard, Timeline, StatusBadge).
- **Coverage:** Every component ships a colocated `*.test.tsx` (unit + `jest-axe`). Every visible batch browser-verified in light + dark.
- **Reusability assessment:** Strong. `cva` variants + `forwardRef` + `asChild` where apt; **token-only** styling (no hard-coded hex); JSDoc contracts (purpose/props/states/a11y). Domain components depend on `src/domain` types, **never Prisma**. Publishable-quality bar met.

---

## Domain Layer (`src/domain`, `src/lib`)
Single source of truth, backend-agnostic, fully unit-tested:
- **Money** (`lib/money.ts`) — `formatNPR` (paisa→NPR, Nepali lakh grouping, cached formatters), `discountPercent`, conversions.
- **Cart** (`domain/cart.ts`) — `CartLine`, `computeCartTotals` (subtotal→discount→tax→shipping).
- **Coupon** (`domain/coupon.ts`) — `computeCouponDiscount` (percent/fixed, min, cap, clamped).
- **Payment** (`domain/payment.ts`) — `PAYMENT_METHODS` (COD-first, Khalti, eSewa-soon).
- **Order** (`domain/order.ts`) — status flow, `buildOrderTimeline`, status metadata.
- **Address / User** — Nepal address contract + `formatAddress`; `UserProfile`.
No calculation is duplicated in a component. This is the layer that lets the backend evolve independently.

---

## Quality Metrics
| Metric | Value |
|---|---|
| **Tests** | **207 passing** across 56 files (unit + a11y) |
| **Accessibility** | `jest-axe` on every component (0 violations); WCAG AA tokens; keyboard/focus/SR verified |
| **Type safety** | TypeScript **strict**, no `any`; app types checked by `next build`, tests by `tsconfig.vitest.json` |
| **ESLint** | Clean (0 errors) |
| **Build health** | `pnpm build` green (Next 16 + Turbopack + Sentry) |

---

## Performance
- **Current baseline:** Not yet measurable — there are no customer pages to profile. Foundation is built *for* the budget: Server Components default, token/CSS-var theming, `next/image` usage, minimal client JS, reduced-motion support, CLS-safe skeletons.
- **Remaining optimizations (M1):** wire `sharp` (TD-004); ISR/caching for catalog; measure LCP/INP/CLS on real pages; watch Sentry client-bundle cost (TD-010).
- **Lighthouse expectations:** A11y/BP/SEO **100** achievable now; Performance 95+ realistic once pages + `sharp` land — enforced at the M1 B7 gate.

---

## Security
- **Authentication:** Not yet implemented (Better Auth is M3) — expected. Boundaries are ready (server/client separation, `env` server-only).
- **Input validation:** **zod** installed + env validated; API conventions (`docs/API.md`) mandate zod at every boundary. No server endpoints exist yet to validate.
- **Secrets management:** env-only, `.gitignore` enforced, validated at boot, `.env.example` documented; no secrets in code or logs.
- **Dependency audit:** 23 prod / 21 dev — all justified against the dependency checklist. No bloat (Radix primitives, Lucide, sonner, next-themes, cva/clsx/tailwind-merge, zod, Prisma/pg, Sentry). No known-abandoned packages.
- **Unsafe patterns:** No `dangerouslySetInnerHTML`; correct client/server boundaries; no console leaks in prod.
- **Remaining (by milestone):** RBAC + audit logging (M3/M4), rate limiting (M2+), CSRF (Server Actions give this), secure uploads (M1 media). Tracked, not overlooked.

---

## DevOps
- **CI/CD:** CI live (`.github/workflows/ci.yml`): install→lint→type-check→test→build on push/PR. **Not yet observed on a real remote push** (no GitHub remote push performed) — steps individually verified locally. No CD/deploy pipeline yet (M6/deploy milestone).
- **Monitoring / error reporting:** Sentry wired (server/edge/client), gated on DSN.
- **Deployment readiness:** Not deployed; target is Vercel + managed Postgres. Deployment guide exists (`docs/DEPLOYMENT.md`).

---

## Documentation Audit
All present and current: `ROADMAP`, `ARCHITECTURE`, `ADR/` (0001–0006 + template), `API`, `DATABASE`, `DESIGN_SYSTEM`, `UI_GUIDELINES`, `COMPONENT_LIBRARY`, `TECH_DEBT`, `RISKS`, `CHANGELOG`, `CONTRIBUTING`, `DEPLOYMENT`, `DECISIONS`, plus M1 planning set (`PRD_M1_CATALOG`, `M1_IMPLEMENTATION_PLAN`, `SEO_STRATEGY`, `ANALYTICS_PLAN`). **Minor gap:** `CONTRIBUTING`/`DEPLOYMENT` should mention the new CI workflow (follow-up).

---

## Technical Debt (open items, prioritized)
| ID | Item | Priority | Plan |
|---|---|---|---|
| TD-004 | `sharp` not a direct dep | P2 | M1-B2 (media infra) |
| TD-002 | e2e (Playwright) missing | P2 | M2 (checkout flows) |
| TD-007 | `User` model vs Better Auth | P2 | M3 (auth) |
| TD-009 | picsum demo host + dev demos on `/` | P2 | M1 (real host + pages) |
| TD-010 | Sentry client-bundle cost | P3 | Accepted; tune at launch |
Resolved in M0: TD-001 (CI), TD-003 (gitattributes), TD-005 (env), TD-008 (db guard). **No open debt blocks M1.**

---

## Risk Register (open, with mitigation)
- **R-002 Scope creep** (High/High) — *mitigating* via milestone gating; keep it.
- **R-003 Bus factor** (Med/High) — *mitigating* via docs; strongest asset.
- **R-011 Trust → bounce** (High/High) — **M1 must deliver** the PDP trust block (COD/reviews/delivery).
- **R-008 Search quality**, **R-009 crawl bloat**, **R-013 CWV** — M1 design decisions already address; verify in B5/B7.
- **R-004/R-006 payments/inventory races** — M2. **R-005 DB latency** — pick region at deploy.
- New: **DB migration unverified in this environment** (Docker was down) — see condition below.

---

## Production Readiness Score (0–100)
| Category | Score | Notes |
|---|---:|---|
| Architecture | 95 | Clean layering, ADRs, marketplace-ready; `features/server` unexercised |
| Code Quality | 95 | Strict TS, DRY, OSS-quality APIs |
| Testing | 88 | 207 unit+a11y; no e2e/integration yet |
| Accessibility | 95 | axe on all; not yet page-level audited |
| Performance | 82 | Built for budget; unmeasured (no pages), `sharp` pending |
| Security | 80 | Env/boundaries solid; auth/RBAC/rate-limit are future milestones |
| Documentation | 98 | Exceptional and current |
| DevOps | 85 | CI live but unrun on remote; no CD yet |
| Scalability | 90 | Schema + domain + monolith paths; untested at load |
| Maintainability | 96 | Feature-based, typed, documented, tested |
| **Overall** | **90** | **Strong foundation; expected gaps are downstream-milestone work** |

---

## Go / No-Go Decision

### ✅ GO to M1 — with one condition

**Evidence for GO:** every code artifact is verified (207 tests green, lint/types/build clean, browser-verified visuals), the architecture is documented and sound, the domain layer enforces single-source business logic, and M1 is fully planned and approved. There is **no open technical debt or risk that blocks starting M1**.

**The one condition:** the **initial DB migration + seed must run cleanly against a live Postgres**. The schema is written and `prisma validate`-clean, but Docker was unavailable during setup so the migration has not been executed end-to-end. This is *exactly M1-B1's first step*, so it converts naturally into the opening task rather than a separate blocker — but it must succeed before catalog data work proceeds.

*(Not a NO-GO: nothing is broken; one runtime path is simply unverified due to a local tooling outage.)*

---

## Action Plan (GO)

**Exact first M1 task (M1-B1, step 1):**
1. Bring up Postgres and verify persistence end-to-end:
   `pnpm db:up && pnpm db:migrate --name init && pnpm db:seed` → confirm tables + seed rows exist (`pnpm db:studio`).
2. Then extend the schema for catalog (slug/price/`categoryId` indexes, `tsvector` for search), regenerate, and build the first `src/features/catalog/server` repository mapping Prisma `Product` → the `domain` `Product` contract, with a unit test on the mapper.

**Housekeeping (fast, non-blocking):** add a CI badge + note to `CONTRIBUTING`/`DEPLOYMENT`; move the `components/dev/*` demos off `/` when the real Home lands (TD-009).

**Do not begin M1 implementation until this review is explicitly approved.**
