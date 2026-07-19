# ADR-0007 — Feature-driven modular monolith

- **Status:** Accepted
- **Date:** 2026-07-19

## Context
M0 organized code by technical layer (`components/`, `domain/`, `lib/`). As features multiply (catalog, search, cart, checkout, orders, payments, reviews, …), layer-first structure scatters a single capability across many folders and blurs ownership. We want the modularity benefits of services without the operational cost of microservices (ADR-0001).

## Decision
From M1, organize by **business capability** under `src/features/<name>/`. Each feature owns `server/` (repositories + actions), `domain/`, `components/`, `hooks/`, `lib/`, `types/`, `validation/`, `tests/`, and exposes a **public API via `index.ts`**. Cross-feature code lives in `src/features/shared/` or the shared design system (`src/components/ui`) — only when genuinely shared. No generic `utils` dumping ground.

**Rules:**
- **Dependency direction:** UI → Feature Domain → Infrastructure. Never the reverse.
- **Repositories are the only layer that imports Prisma.** Server Actions / route handlers consume repositories; repositories map Prisma models → domain types at the boundary.
- Features depend on each other only through published barrels, keeping seams clean for a future extraction.

## Consequences
- **+** High cohesion, clear ownership, easy to reason about and test a capability end-to-end.
- **+** The Prisma-only-in-repositories rule keeps the DB swappable/mockable and the domain pure.
- **+** Clean seams if any feature must later become a service.
- **−** More folders/barrels; small features can feel ceremonial (accepted).
- **Migration:** M0's shared design system stays in `src/components/ui` (genuinely cross-feature). Existing cross-feature domain (`src/domain/*`, `src/lib/money`) remains shared; feature-specific logic moves into its feature as touched. Not a big-bang refactor.

## Alternatives considered
- **Layer-first (status quo):** simpler at tiny scale, but ownership/cohesion degrade as features grow. Rejected for M1+.
- **Microservices:** premature (ADR-0001). Rejected.
