# ADR-0002 — Better Auth over Clerk

- **Status:** Accepted
- **Date:** 2026-07-18

## Context
We need authentication (email/password, sessions, later OAuth + phone/OTP for Nepal). Clerk offers the fastest start; Better Auth is self-hosted and owns its data in our Postgres.

## Decision
Use **Better Auth**, storing users/sessions in our own Postgres.

## Consequences
- **+** No per-monthly-active-user billing — a five-figure/month tax at scale for a solved problem.
- **+** User data lives in our DB; joins to orders/addresses are trivial and private.
- **+** Full control over phone/OTP flows that Nepal onboarding will need.
- **−** We own security patching, session hardening, and flows Clerk would give for free.
- **Watch:** treat auth as security-critical — rate limit, audit-log, and test it thoroughly.

## Alternatives considered
- **Clerk:** fastest DX but per-MAU cost and data offboarding risk at scale.
- **Auth.js (NextAuth):** viable, but Better Auth's typed, DB-first model fits our Prisma stack better.
