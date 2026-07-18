# Oren Shop — Master Roadmap

> Single source of truth for what we're building and in what order.
> **Rule:** finish a milestone before starting the next. Revenue is possible at the end of **M2**.

**Launch market:** Nepal 🇳🇵 — NPR currency, COD-first, Khalti as launch gateway, mobile-first.
**Marketplace:** schema-ready (vendor/payout tables exist), single-vendor UI at launch.
**Team:** solo, experienced dev.

---

## Status

| | |
|---|---|
| **Current milestone** | M0 — Foundation |
| **Current task** | M0-T5 — Component library (Batches 1–4 ✅ done; building 5–7) |
| **Next task** | Batch 5 — Ecommerce (Product Card · Gallery · Price · Rating · Stock/Discount Badge · Qty · Variant · Add-to-Cart · Wishlist) |
| **Last shipped** | Batch 4 — Badge · Alert · Toast · Dialog · Sheet · Tooltip · Skeleton · Spinner · Empty · Error; MobileNav refactored onto Sheet; 103 tests green; PRR passed; verified light/dark |
| **Open blocker** | M0-T4 initial migration still pending a live DB: `pnpm db:up && pnpm db:migrate --name init && pnpm db:seed` |

---

## Milestones

### M0 — Foundation *(in progress)*
**Goal:** a spine that won't rot — tooling, data model, design system, CI. No customer features yet.

| ID | Task | Complexity | Depends on | Acceptance criteria |
|----|------|-----------|-----------|--------------------|
| M0-T1 | Scaffold Next.js 16 (TS, Tailwind 4, App Router, `src/`) | S | — | ✅ `pnpm build` passes |
| M0-T2 | pnpm + build-script approval, reproducible install | S | T1 | ✅ clean `pnpm install` |
| M0-T3 | Git init + `.gitignore` + first commit | S | T1 | ✅ repo initialized |
| M0-T4 | Prisma + Postgres data model v1 (marketplace-ready) | L | T1 | 🟡 Schema modeled + validated + builds; migration pending live DB |
| M0-T5 | Design system: docs → tokens → theme → Tailwind → shadcn → layout → primitives | L | T1 | 🟡 Docs done (ADR-0006); implementation pending approval |
| M0-T6 | Feature-based folder structure + conventions | S | T1 | `docs/ARCHITECTURE.md` reflects tree |
| M0-T7 | Env config + validation (`env.ts` with zod) | S | T4 | Invalid env fails fast at boot |
| M0-T8 | CI (typecheck, lint, build) + Husky pre-commit | M | T1 | CI green on push |
| M0-T9 | Error monitoring (Sentry) + logging baseline | M | T1 | Errors reach Sentry in prod |

### M1 — Catalog
**Goal:** a browsable store. Products, categories, images, search, filters.
Products, variants, categories (nested), media (R2), PDP + PLP, Postgres full-text search + faceted filters, pagination. Add `sharp` for image optimization here.

### M2 — Commerce Core *(first revenue)*
**Goal:** customers can pay. Cart, checkout, orders, **COD + Khalti**, invoices, order emails (Resend), inventory decrement, stock reservation.

### M3 — Accounts
Auth (Better Auth), profile, multiple addresses, order history, wishlist, notifications.

### M4 — Admin
Admin dashboard, product/inventory/order management, users, RBAC, audit logs, settings.

### M5 — Trust & Growth
Reviews & ratings (verified-purchase), coupons/discounts, SEO (metadata, sitemap, robots, structured data, OG), canonical URLs.

### M6 — Scale & Polish
Redis caching, CDN/image pipeline, DB index pass, analytics (PostHog), performance budget, infinite scroll, rate limiting hardening.

### M7+ — Differentiators
AI (recommendations, search, description generator, chat assistant), multi-vendor UI + payouts, loyalty points, flash sales, referrals, blog/landing pages, email campaigns.

---

## Backlog (unscheduled, captured so we don't forget)
- Multi-language (Nepali/English) i18n
- Delivery partner / logistics tracking integration
- eSewa + PayPal gateways (after Khalti proven)
- Returns / refunds / RMA flow
- Gift cards, store credit
- PWA / offline cart
- Fraud checks on COD (address/phone verification, COD limits)

---

## Definition of Done (every feature)
Schema → API (validated w/ zod) → UI → error handling → tests → docs → security review → performance review.
