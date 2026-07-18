# ADR-0001 — Next.js monolith over separate NestJS backend

- **Status:** Accepted
- **Date:** 2026-07-18

## Context
We need a backend for APIs, auth, and business logic. Options ranged from a standalone NestJS service to a full-stack Next.js app. The team is a solo experienced dev; scale ambition is high but current load is zero.

## Decision
Build a **Next.js full-stack monolith** (App Router route handlers + server actions). No separate backend service at this stage.

## Consequences
- **+** One deploy target, one auth surface, one observability setup. Fastest path to revenue.
- **+** Shared types across client/server; no API client codegen overhead.
- **−** All logic scales together; a hot path can't scale independently yet.
- **Watch:** keep business logic in `features/*/server` (framework-agnostic) so a future extraction to a dedicated service is mechanical, not a rewrite.

## Alternatives considered
- **Separate NestJS API:** doubles ops surface for zero present benefit; premature.
- **Serverless functions per domain:** fragmentation and cold-start complexity too early.

Extract a service later **only** when a component demonstrably needs independent scaling.
