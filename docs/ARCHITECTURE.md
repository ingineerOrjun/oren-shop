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
Full records live in [`docs/ADR/`](ADR/README.md). Summary:

- **[ADR-0001](ADR/0001-monolith-over-nestjs.md)** — Next.js monolith over separate NestJS backend.
- **[ADR-0002](ADR/0002-better-auth-over-clerk.md)** — Better Auth over Clerk (no per-MAU tax; own the data).
- **[ADR-0003](ADR/0003-marketplace-ready-schema.md)** — Marketplace-ready schema, single-vendor UI.
- **[ADR-0004](ADR/0004-nepal-first-commerce.md)** — Nepal-first commerce (COD-first, NPR/paisa, Khalti, mobile).
- **[ADR-0005](ADR/0005-postgres-fts-first.md)** — Postgres full-text search before Meilisearch.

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
