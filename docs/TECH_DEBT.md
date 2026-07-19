# Technical Debt Register

Every deliberate shortcut is recorded here so debt stays visible. Priority: P1 (address soon) → P3 (nice to have).

| ID | What was deferred | Why | Impact | Recommended fix | Priority | Status |
|----|-------------------|-----|--------|-----------------|----------|--------|
| TD-001 | ~~No CI pipeline~~ | — | — | GitHub Actions `ci.yml`: install → lint → test:types → test → build | P1 | ✅ Resolved 2026-07-19 (M0-T8) |
| TD-002 | Unit test runner (Vitest + RTL) live; **e2e (Playwright) still pending** | Unit covers components now; e2e needed once flows exist | Flows (cart→checkout) untested end-to-end | Add Playwright in M2 (checkout) | P2 | 🟡 Unit done 2026-07-18; e2e planned (M2) |
| TD-003 | ~~`.gitattributes` not pinned~~ | — | — | Added `* text=auto eol=lf` | P2 | ✅ Resolved 2026-07-18 |
| TD-004 | ~~`sharp` not a direct dependency~~ | — | — | Added `sharp`; `next.config` serves AVIF/WebP (verified `/_next/image` → AVIF) | P2 | ✅ Resolved 2026-07-19 (M1-B5) |
| TD-005 | ~~No env validation~~ | — | — | zod-validated `src/lib/env.ts` + boot check in `instrumentation.ts` | P1 | ✅ Resolved 2026-07-19 (M0-T7) |
| TD-006 | ~~No error monitoring~~ | — | — | `@sentry/nextjs` wired (server/client/edge), gated on `SENTRY_DSN` | P2 | ✅ Resolved 2026-07-19 (M0-T9) |
| TD-010 | Sentry active adds ~20–30kb to client bundle | Observability > bundle at launch | Client JS grows when DSN set | Tune sample rates; lazy Replay off; measure in perf gate | P3 | Accepted (activate at launch) |
| TD-011 | ~~Product list loads all variants to derive min-price/stock~~ | — | — | Denormalized `minPriceInPaisa`/`minCompareAtPaisa`/`inStock` on Product (`recomputeProductAggregates`); list queries no longer load variants; price sort/filter enabled | P2 | ✅ Resolved 2026-07-19 (M1-B2) |
| TD-012 | PLP card actions are interim: add-to-cart routes to PDP, wishlist prompts sign-in | Cart/wishlist/account features not built yet | Quick-add from PLP not functional | Wire to real cart/wishlist actions when those features land | P2 | Planned (cart/account milestones) |
| TD-007 | `User` model not yet reconciled with Better Auth's expected tables | Auth integration is M3 | Auth wiring may need field/table alignment | Map Better Auth to existing `User`, add session/account tables | P2 | Planned (M3) |
| TD-008 | ~~`db.ts` ad-hoc `DATABASE_URL` guard~~ | — | — | Now uses validated `env.DATABASE_URL` | P1 | ✅ Resolved 2026-07-19 (M0-T7) |
| TD-009 | Demo pages (`components/dev/*`) moved to `/dev/ui` (noindex); `picsum.photos` still the image host | Real Home now on `/`; demos kept for reference | Dev-only route + placeholder host ship in prod | Remove/guard `/dev/ui` before launch; swap picsum → R2/CDN | P2 | 🟡 Demos off `/` (M1-B6); host swap pending |
| TD-013 | Client vendor bundle ~1 MB uncompressed (~250–300 KB gz), shared across routes | Framework + Sentry SDK + Radix are essential | First Load JS above ideal (~200 KB gz) | Lazy-load Sentry when no DSN; dynamic-import heavy islands; analyze with a bundle report in CI | P2 | Open (measured M1-B6) |
| TD-014 | **No strict Content-Security-Policy** — only baseline headers shipped (nosniff, frame, referrer, permissions, HSTS) | Nonce-based CSP needs coordination with Next's inline runtime + Sentry; risk of breakage without careful rollout | XSS has fewer guardrails (R-014) | Add nonce/hash CSP in M2 before auth/checkout; report-only first, then enforce | P2 | Open (M1-B7) |
| TD-015 | **Analytics adapter not wired** — `track()` buffers to `window.__OREN_ANALYTICS__`; no provider, no consent gate, no persistence | Provider (PostHog) is M6; call-sites + adapter seam built now so wiring is a one-function change (ADR-0008) | No funnels/retention captured yet; buffered events dropped on unload (R-015) | Implement `createAdapter()` (PostHog) + consent banner; keep the buffer as a dev sink | P2 | Open (M1-B7) |
| TD-016 | **No Lighthouse / e2e in CI** — B7 perf & a11y verified manually (preview MCP, real browser) but not gated automatically | Tooling for automated Lighthouse/Playwright not yet in the pipeline | Perf/a11y regressions could slip in between manual passes (R-013, R-016) | Add Lighthouse CI (budgets: A11y/BP/SEO=100, Perf 95+) + Playwright a11y smoke in M2 | P2 | Open (M1-B7) |
