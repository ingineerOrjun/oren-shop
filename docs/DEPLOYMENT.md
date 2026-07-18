# Deployment

Detailed runbook fills in as infrastructure is provisioned. Target topology below.

## Target topology
- **App:** Next.js on **Vercel** (or Docker on Railway/Fly as alternative).
- **Database:** managed **PostgreSQL** in a region near Nepal (Singapore / Mumbai) — see [R-005](RISKS.md).
- **Storage:** Cloudflare **R2** (S3-compatible) for product media.
- **Cache:** Redis (managed) — introduced in M6.
- **Email:** Resend. **Monitoring:** Sentry. **Analytics:** PostHog.

## Environments
| Env | Branch | Database | Purpose |
|-----|--------|----------|---------|
| Local | any | local Postgres (Docker) | development |
| Preview | PR branches | ephemeral/staging DB | review |
| Production | `main` | production Postgres | live |

## Release checklist (draft)
1. CI green (typecheck, lint, build, tests).
2. `prisma migrate deploy` against target DB (review migration first).
3. Verify required env vars present (env module fails fast if not).
4. Smoke test critical paths: browse → cart → checkout (COD) → order confirmation.
5. Confirm Sentry receiving events; check error rate post-deploy.
6. Rollback trigger: error rate spike or checkout failure → redeploy previous build; migrations must be backward-compatible.

## Secrets
Managed via platform env vars only. Never committed. Rotate on any suspected exposure.

## Environment variables
Canonical list in `.env.example` (added M0-T7); each validated at boot via `src/lib/env.ts`.
