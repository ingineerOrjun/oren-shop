# Contributing

## Local setup
1. Install Node 20+ and enable pnpm (`npm i -g pnpm`).
2. `pnpm install`
3. Copy `.env.example` → `.env` and fill values (added in M0-T7).
4. `pnpm dev` → http://localhost:3000

## Git workflow
- Default branch: `main`. Never commit directly to `main`; branch per change.
- **Branch names:** `feat/<scope>`, `fix/<scope>`, `chore/<scope>`, `docs/<scope>`, `refactor/<scope>`.
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/) — `type(scope): summary`. Keep them small and coherent.
- Open a PR into `main`. CI (typecheck + lint + build) must be green. Squash-merge.

## Definition of Done (features/material changes)
Requirements (functional + non-functional) · architecture · DB design · API design · UI/UX (loading/empty/error/success, responsive, a11y, dark mode) · validation · error handling · security review · performance review · tests · docs updated · deployment note. See `../CLAUDE.md`.

## Code style
- TypeScript strict, no `any`. zod at every external boundary.
- Feature-based structure (`src/features/*`); data access in `features/*/server`, never in components.
- Run `pnpm lint` before pushing. Prefer reuse over duplication; justify every new dependency.

## When you take a shortcut
Record it in `TECH_DEBT.md`. When you make a significant decision, add an ADR and a line in `DECISIONS.md`.
