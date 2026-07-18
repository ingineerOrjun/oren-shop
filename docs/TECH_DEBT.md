# Technical Debt Register

Every deliberate shortcut is recorded here so debt stays visible. Priority: P1 (address soon) → P3 (nice to have).

| ID | What was deferred | Why | Impact | Recommended fix | Priority | Status |
|----|-------------------|-----|--------|-----------------|----------|--------|
| TD-001 | No CI pipeline yet | Foundation still forming | Regressions can land unnoticed | GitHub Actions: typecheck + lint + build on PR | P1 | Planned (M0-T8) |
| TD-002 | No automated tests yet | No business logic to test until M0-T4+ | Low now, grows fast | Vitest (unit) + Playwright (e2e) as features land | P1 | Planned |
| TD-003 | ~~`.gitattributes` not pinned~~ | — | — | Added `* text=auto eol=lf` | P2 | ✅ Resolved 2026-07-18 |
| TD-004 | `sharp` not yet a direct dependency | Belongs with product images | Prod image optimization not wired | Add `sharp` + config in M1 (catalog) | P2 | Planned (M1) |
| TD-005 | No env validation (`src/lib/env.ts`) | Pending data-model task | Misconfig fails at runtime, not boot | zod-validated env module | P1 | Planned (M0-T7) |
| TD-006 | No error monitoring (Sentry) | Pre-product | Blind to prod errors | Wire Sentry | P2 | Planned (M0-T9) |
