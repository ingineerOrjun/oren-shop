# Oren Shop — Architecture & Decision Log

## Overview
Oren Shop is a mobile-first ecommerce platform for the Nepal market, built as a **Next.js full-stack monolith**. The data model is marketplace-ready from day one; the vendor-facing UI is deferred.

## Tech Stack (decided)

| Layer | Choice | Notes |
|-------|--------|-------|
| Framework | Next.js 16 (App Router, Turbopack) | Full-stack monolith |
| Language | TypeScript (strict) | |
| UI | React 19, Tailwind CSS 4, shadcn/ui | Dark mode, mobile-first |
| DB | PostgreSQL | |
| ORM | Prisma | |
| Auth | Better Auth | Own the data; no per-MAU cost |
| Payments | COD (first-class), Khalti | eSewa + PayPal later |
| Storage | Cloudflare R2 | S3-compatible |
| Search | Postgres full-text → Meilisearch (~10k SKUs) | Don't run a cluster for 200 products |
| Cache | Redis | Added in M6 |
| Email | Resend | |
| Monitoring | Sentry | |
| Analytics | PostHog | |
| Deploy | Vercel (app) + managed Postgres (Neon/Railway) | Docker for local parity |

## Architecture Decision Records (ADRs)

### ADR-001 — Monolith over separate NestJS backend
A separate service doubles deploy/auth/observability surface for zero benefit at current scale. Extract a service later *only* when one needs independent scaling. **Status: Accepted.**

### ADR-002 — Better Auth over Clerk
Clerk is faster to start but bills per monthly-active-user — a five-figure/month tax at scale for a solved problem. Better Auth keeps user data in our Postgres. **Status: Accepted.**

### ADR-003 — Marketplace-ready schema, single-vendor UI
Products/orders carry `vendorId`; payout tables exist from v1. Retrofitting tenancy into orders/payments later is a brutal migration. We just don't build vendor onboarding yet. **Status: Accepted.**

### ADR-004 — Nepal-first commerce assumptions
COD is a first-class payment method (not an afterthought), NPR is the base currency, Khalti is the launch gateway, and mobile is the primary form factor. **Status: Accepted.**

### ADR-005 — Postgres full-text search before Meilisearch
Ship search with Postgres `tsvector` + GIN indexes; introduce Meilisearch when catalog size/relevance demands it. **Status: Accepted.**

## Folder Structure (feature-based)
```
src/
  app/                # Next.js App Router (routes, layouts, route handlers)
    (shop)/           # customer-facing storefront
    (admin)/          # admin panel
    api/              # route handlers (webhooks, etc.)
  features/           # feature modules (cart, catalog, checkout, auth, ...)
    <feature>/
      components/     # feature UI
      server/         # server actions, data-access, services
      schemas/        # zod schemas (validation, shared types)
      hooks/          # client hooks
  components/ui/      # shadcn/ui primitives (shared, dumb)
  lib/                # cross-cutting: db client, env, auth, utils
  server/             # shared server infra (db, redis, mail, storage)
  styles/             # global styles, tokens
prisma/               # schema.prisma, migrations, seed
docs/                 # roadmap, architecture, api, db, deployment
```

## Coding Standards
- SOLID, Clean Architecture, DRY, KISS. Strong typing everywhere; no `any`.
- Validate all external input with **zod** at the boundary (route handlers, server actions, env).
- Server-side data access lives in `features/*/server` — never query the DB from a component.
- Comments only where the *why* isn't obvious from the code.

## Environment Variables
Validated at boot via `src/lib/env.ts` (zod). App refuses to start on invalid/missing env. See `.env.example` (added in M0-T7).
