# Technical Debt Register

Every deliberate shortcut is recorded here so debt stays visible. Priority: P1 (address soon) → P3 (nice to have).

| ID | What was deferred | Why | Impact | Recommended fix | Priority | Status |
|----|-------------------|-----|--------|-----------------|----------|--------|
| TD-001 | No CI pipeline yet | Foundation still forming | Regressions can land unnoticed | GitHub Actions: typecheck + lint + build on PR | P1 | Planned (M0-T8) |
| TD-002 | Unit test runner (Vitest + RTL) live; **e2e (Playwright) still pending** | Unit covers components now; e2e needed once flows exist | Flows (cart→checkout) untested end-to-end | Add Playwright in M2 (checkout) | P2 | 🟡 Unit done 2026-07-18; e2e planned (M2) |
| TD-003 | ~~`.gitattributes` not pinned~~ | — | — | Added `* text=auto eol=lf` | P2 | ✅ Resolved 2026-07-18 |
| TD-004 | `sharp` not yet a direct dependency | Belongs with product images | Prod image optimization not wired | Add `sharp` + config in M1 (catalog) | P2 | Planned (M1) |
| TD-005 | No env validation (`src/lib/env.ts`) | Pending data-model task | Misconfig fails at runtime, not boot | zod-validated env module | P1 | Planned (M0-T7) |
| TD-006 | No error monitoring (Sentry) | Pre-product | Blind to prod errors | Wire Sentry | P2 | Planned (M0-T9) |
| TD-007 | `User` model not yet reconciled with Better Auth's expected tables | Auth integration is M3 | Auth wiring may need field/table alignment | Map Better Auth to existing `User`, add session/account tables | P2 | Planned (M3) |
| TD-008 | `db.ts` reads `DATABASE_URL` with an ad-hoc guard | Env module is M0-T7 | Config errors surface late | Centralize via zod-validated `src/lib/env.ts` | P1 | Planned (M0-T7) |
| TD-009 | `next.config` allows `picsum.photos`; dev demo pages (`components/dev/*`) render on `/` | Design-system verification needs sample images/data | Demo code + placeholder host in the app | Replace with R2/CDN host; move demos off `/` when real pages land | P2 | Planned (M1) |
