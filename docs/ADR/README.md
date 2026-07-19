# Architecture Decision Records

Each ADR captures one significant decision: its context, the decision, and consequences.
ADRs are immutable once **Accepted** — to reverse one, write a new ADR that supersedes it and update the old one's status.

Use `TEMPLATE.md` for new records. Number sequentially. Log each in `../DECISIONS.md`.

| # | Title | Status |
|---|-------|--------|
| [0001](0001-monolith-over-nestjs.md) | Next.js monolith over separate NestJS backend | Accepted |
| [0002](0002-better-auth-over-clerk.md) | Better Auth over Clerk | Accepted |
| [0003](0003-marketplace-ready-schema.md) | Marketplace-ready schema, single-vendor UI | Accepted |
| [0004](0004-nepal-first-commerce.md) | Nepal-first commerce assumptions | Accepted |
| [0005](0005-postgres-fts-first.md) | Postgres full-text search before Meilisearch | Accepted |
| [0006](0006-design-system-foundation.md) | Design system foundation (Quiet Premium Minimalism, orange, Inter) | Accepted |
| [0007](0007-feature-driven-modular-monolith.md) | Feature-driven modular monolith (features own their layers; repositories only Prisma consumers) | Accepted |
