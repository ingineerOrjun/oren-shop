# Changelog

All notable changes to Oren Shop. Format based on [Keep a Changelog](https://keepachangelog.com/); project uses [Semantic Versioning](https://semver.org/) once released.

## [Unreleased]

### Added
- **Design system foundation (docs)** — `DESIGN_SYSTEM.md` (principles, OKLCH color, Inter type scale, 8px spacing, radius, elevation, Lucide icons, motion), `UI_GUIDELINES.md` (accessibility, performance, responsive, page templates, voice), `COMPONENT_LIBRARY.md` (primitive + ecommerce component contracts). Direction: Quiet Premium Minimalism, brand orange `#F97316`. Implementation pending approval.
- **Data model v1** — Prisma 7 schema (25 models): RBAC (roles/permissions), catalog with attribute-based variants, append-only inventory ledger, orders/payments (COD + Khalti), Nepal-native addresses, reviews, coupons, audit log. Uses the `pg` driver adapter, a hot-reload-safe DB singleton (`src/server/db.ts`), an idempotent seed, and a docker-compose Postgres.
- Next.js 16 application scaffold (App Router, TypeScript strict, Tailwind 4, Turbopack, `src/`).
- Reproducible pnpm setup with approved native builds (`sharp`, `unrs-resolver`).
- Engineering operating contract (`CLAUDE.md`) enforced every session.
- Documentation system: `ROADMAP`, `ARCHITECTURE`, `ADR/` (0001–0005), `API`, `DATABASE`, `TECH_DEBT`, `RISKS`, `DECISIONS`, `CONTRIBUTING`, `DEPLOYMENT`, `CHANGELOG`.
- Git repository initialized.
