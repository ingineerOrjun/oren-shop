# M1 — Final Review: Storefront & Discovery

- **Milestone:** M1 (Catalog / Storefront & Discovery)
- **Date:** 2026-07-19
- **Batches:** B1 (Catalog foundation) · B2 (Category/PLP) · B3 (PDP) · B4 (Search) · B5 (SEO) · B6 (Performance/Home) · B7 (Analytics, polish, QA, release readiness)
- **Verdict:** **GO** for M2 — with three follow-ups sequenced first (see §16).

---

## 1. Executive Summary

M1 delivers a **browsable, discoverable, server-rendered storefront** for a Nepal-first marketplace: a real Home page, category listing pages with faceted filters/sort/pagination, a conversion-optimized product detail page with instant variant resolution and a COD/delivery trust block, typo-tolerant Postgres search with autocomplete, production SEO (metadata, JSON-LD, sitemap/robots, AVIF/WebP), a performance layer (cached repository reads, server-rendered grids, warm TTFB ~40 ms), and — in B7 — a **provider-agnostic analytics system**, baseline security headers, an accessibility/UX/performance/security pass, and end-to-end browser QA.

The architecture holds to the operating contract throughout: a **feature-driven modular monolith** where repositories are the only Prisma consumers, business logic lives once in domain libraries, and UI depends on domain types — never Prisma models. The codebase is at **267 passing tests (0 skipped)** with a green PRR gate (lint, typecheck, build, tests).

What M1 is **not**: it is not transactional. There is no cart, checkout, payment, or account yet (those are M2/M3). Add-to-cart and wishlist on listing cards are deliberately interim (TD-012). The catalog is a 25-product seed. Analytics is wired end-to-end but sinks to an inspectable `window` buffer until a provider is connected (TD-015). These are known, documented boundaries — not surprises.

**Overall score: 92/100.** M1 is production-quality for a discovery storefront and a clean foundation for revenue in M2.

---

## 2. Scope Delivered

| Area | Delivered |
|------|-----------|
| Catalog data | Feature-driven `catalog` + `inventory`; repositories map Prisma→domain; denormalized product aggregates (min price, in-stock) for list queries |
| Category / PLP | `/c/[...slug]` SSR: subtree resolution, breadcrumbs, faceted filters (brand/price/in-stock), sort, URL-synced pagination, mobile filter sheet, all UI states |
| Product detail | `/p/[slug]`: gallery, instant variant→SKU resolution, reactive price/stock, quantity clamp, COD/delivery trust block above CTA, sticky mobile CTA, related + recently-viewed |
| Search | Postgres weighted `tsvector` + `pg_trgm` typo/prefix + `ILIKE`, injection-safe; `/api/search/suggest`; header autocomplete (combobox a11y); `/search` results |
| SEO | Centralized metadata builders; Product/Breadcrumb/ItemList/Organization/WebSite JSON-LD (escaped serializer); dynamic sitemap/robots; AVIF/WebP via `sharp` |
| Performance | `features/performance` — `cachedQuery`, revalidate/tags, render policy; server-rendered cards/grids + wishlist island; warm TTFB ~40 ms |
| Analytics (B7) | `features/analytics` — one typed `track()`, adapter seam, RSC-safe islands; 20 events wired and verified in-browser |
| Security (B7) | Baseline security headers on every response; input validation via zod at all external boundaries |
| Quality (B7) | A11y fix (pagination), UX/perf/security review, browser QA (light/dark, mobile/desktop), release readiness |

---

## 3. Architecture Review

**Strong.** The feature-driven modular monolith (ADR-0007) is applied consistently: `src/features/{catalog, inventory, search, seo, performance, analytics}`, each with a barrel `index.ts` that other features import through. The dependency direction (UI → domain → infrastructure) holds, and **repositories are the only layer touching Prisma** — verified by inspection across all features. Business logic (pricing, delivery, variant resolution, search ranking) lives once in domain/lib and is consumed, never recomputed.

B7's analytics feature (ADR-0008) is a good example of the contract paying off: it introduced a cross-cutting concern (event tracking on server-rendered pages) **without** violating the server-first rendering model or coupling any call-site to a vendor. The three emission primitives (`TrackEvent`, `TrackedLink`, `TrackedGrid`) keep catalog UI on the server while still capturing clicks.

**Minor debt:** some genuinely shared logic still lives in `src/domain/*` and `src/lib/*` from M0 rather than a feature; this is intentional (cross-feature) and acceptable.

**Score: 9.5/10.**

---

## 4. Product Review

The storefront covers the full discovery funnel: land (Home) → browse (category/PLP) → find (search) → evaluate (PDP) → intent (add-to-cart/wishlist signals). PDP conversion elements are deliberate for the Nepali market: COD/Khalti/eSewa trust block and delivery estimate sit directly above the CTA, variant availability is reflected instantly, and a sticky mobile CTA keeps the action in reach. Every screen has loading/empty/error/success states.

**Gap (by design):** the funnel ends at *intent*, not *purchase* — add-to-cart routes to PDP and wishlist prompts sign-in (TD-012). This is the correct M1 boundary; revenue is M2.

**Score: 9/10** (full marks deferred until the funnel closes in M2).

---

## 5. Testing Review

- **267 tests, 71 files, 0 skipped**, all green. Vitest + Testing Library + jest-axe.
- Coverage is strongest where it matters: domain logic (pricing, variant resolution, search query building, URL state), repositories (mapping), and component a11y (jest-axe) / behavior.
- Analytics added focused tests for `track()` dispatch and the buffer fallback.

**Honest gaps:** no end-to-end tests yet (Playwright deferred, TD-002) and no automated Lighthouse (TD-016). B7 compensated with **real-browser QA via the preview MCP** — but that is a manual pass, not a CI gate.

**Score: 8.5/10.**

---

## 6. Accessibility Review

Reviewed keyboard nav, focus order/rings, ARIA, and interactive widgets across Home, PLP, PDP, and search.

- **Verified good:** search is a proper `combobox` (roles/`aria-expanded`/`aria-activedescendant`); dialogs and the mobile filter sheet use Radix (focus trap, Esc, restore); variant selectors are radio groups; every icon control has an accessible name (confirmed in the a11y snapshot); focus-visible rings are present; jest-axe passes on components.
- **Fixed in B7:** disabled pagination Previous/Next were `<a>` elements with real hrefs + `pointer-events-none` — that blocks the mouse but **not the keyboard**, so a keyboard user could tab to and activate a link to page 0/N+1. They now render non-interactive `<span>`s when disabled.

**Honest limitation:** no automated axe run against fully-rendered pages in CI, and no screen-reader pass with an actual AT. Component-level a11y is tested; page-level is manual.

**Score: 9/10.**

---

## 7. Performance Review

B6 did the heavy lifting (cached repository reads, server-rendered grids + isolated wishlist island, lean text-first Home). B7 **preserved** that profile rather than regressing it:

- The analytics islands are minimal: `TrackEvent` renders `null`; `TrackedGrid` adds **one** delegated listener per grid regardless of card count; `TrackedLink` wraps `next/link`. Product cards **stay server components** — no per-card hydration was introduced.
- Warm TTFB measured ~40 ms in B6 on cached reads; the prod build succeeds with all routes intact (`/`, `/products`, `/c/[...slug]`, `/p/[slug]`, `/search` dynamic; `robots`/`sitemap`/`_not-found` handled).

**Honest limitation:** **no Lighthouse scores were produced.** No Lighthouse tooling is available in this environment, and running it against the dev server would give misleading numbers (unoptimized, HMR). I did not fabricate scores. Field/lab CWV gating is deferred to CI (TD-016). Known bundle debt: shared vendor JS ~250–300 KB gz (TD-013).

**Score: 9/10** (capped by the absence of a real Lighthouse/field measurement).

---

## 8. SEO Review

Centralized in `features/seo`: metadata builders per page type, consolidated structured data (Product + AggregateOffer, BreadcrumbList, ItemList, Organization, WebSite + SearchAction), filter-aware canonical/robots (facet pages → clean base, `noindex` on multi-facet/search), dynamic `/sitemap.xml` (25 products + 14 categories) and `/robots.txt`, `metadataBase`, and AVIF/WebP images. JSON-LD is emitted through a serializer that escapes `<` (XSS-safe). Verified in prior batches via curl/HTML inspection.

**Score: 9.5/10.**

---

## 9. Analytics Review

The B7 headline. A single typed `track()` API over a discriminated-union event catalog (`events.ts`) means **no stringly-typed event names anywhere** — a wrong name or payload fails `tsc`. The `AnalyticsAdapter` seam makes the provider swappable (PostHog/GA4/Segment) without touching any call-site. Twenty events are wired across Home, PLP, PDP, search, and recently-viewed, and were **verified firing end-to-end in a real browser**: `product_viewed` and `add_to_cart_clicked` on the PDP, `search_performed` and (delegated) `search_result_clicked` on search — each with correct, typed payloads in `window.__OREN_ANALYTICS__`.

**Honest limitation:** no provider is connected yet, so events sink to a `window` buffer and are dropped on unload (TD-015). There is no consent gate yet (needed before durable capture). This is the correct pre-launch state — the plumbing is done and verified; only the sink and consent remain.

**Score: 9/10.**

---

## 10. Security Review

- **Input validation:** every external boundary (route handlers, search params, env) is zod-validated. Search SQL is parameterized `Prisma.sql` — **not** string-concatenated — so it is injection-safe (re-confirmed in B7).
- **XSS:** the only `dangerouslySetInnerHTML` is the JSON-LD serializer, which escapes `<`. No other unsafe HTML.
- **Headers (new in B7):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera/mic/geo/topics denied), `X-DNS-Prefetch-Control`, and HSTS — emitted on every response (verified via `curl -I`).
- **No open redirects, no secrets in logs, no sensitive data in URLs.** Analytics payloads carry no PII (IDs, lengths, positions — no user identifiers).

**Honest limitation:** **no strict CSP yet** (TD-014) — nonce-based CSP is deferred to M2 because it must be coordinated with Next's inline runtime and Sentry to avoid breakage. Baseline headers are defense-in-depth in the meantime.

**Score: 9/10** (capped until CSP lands).

---

## 11. Maintainability / DX Review

- Feature barrels give clear seams and ownership; a new engineer can reason about a capability end-to-end in one folder.
- TypeScript strict, **no `any`**, zod at boundaries, conventional commits, and a documentation trail (ADRs, DECISIONS, CHANGELOG, RISKS, TECH_DEBT, ROADMAP) kept current per batch.
- The PRR gate (lint/typecheck/build/tests) and the "1M-users test" are applied per change. Tech debt is never invisible — every shortcut has a TD entry.

**Score: 9.5/10.**

---

## 12. Scalability Review (the 1M-users test)

- **Reads:** catalog repository reads are cached (dedupe within a request, persist cross-request), so 1M browsers don't translate to 1M DB hits. Denormalized product aggregates avoid loading variants for list/sort/filter.
- **Rendering:** server components + a thin hydration surface keep client cost flat as the catalog grows.
- **Search:** Postgres FTS + trigram indexes are right for a small/medium catalog; the Meilisearch trigger is defined (ADR-0005) for when relevance/scale demands it.
- **Analytics:** one delegated listener per grid (not per card) and a provider-agnostic sink scale cleanly.

**Watch items at scale:** DB region latency to Nepal (R-005), COD abuse controls (R-001), and the vendor bundle size (TD-013). None block M1.

**Score: 9/10.**

---

## 13. Production Readiness (PRR Gate)

| Check | Result |
|-------|--------|
| `pnpm lint` | ✅ pass |
| `pnpm typecheck` | ✅ pass (`tsc --noEmit`) |
| `pnpm build` | ✅ pass (no deprecation warnings after `disableLogger` cleanup) |
| `pnpm test` | ✅ **267 passed / 71 files / 0 skipped** |
| Browser QA | ✅ Home/PDP/Search, light+dark, mobile+desktop — no console/hydration errors; analytics verified firing |

---

## 14. Notable Finding — Bug Caught in QA

Browser QA caught a **real RSC-boundary bug** that typecheck and unit tests could not: `TrackedGrid` was initially given a `buildEvent(id, position)` **function** prop from Server Components. Functions cannot cross the Server→Client boundary, so Next threw *"Functions cannot be passed directly to Client Components"* at render — the pages still returned 200 but the grid's tracking was broken. Fixed by passing a **serializable event seed** (event minus `product_id`/`position`) and reattaching the click-time fields on the client. This is exactly why B7 mandated real-browser verification, and it is now confirmed working (delegated `search_result_clicked` fires with the reconstructed payload).

---

## 15. Tech Debt & Risks Carried into M2

**New debt (B7):** TD-014 (no strict CSP), TD-015 (analytics adapter not wired / no consent), TD-016 (no Lighthouse/e2e in CI).
**Standing debt:** TD-002 (Playwright e2e), TD-009 (`/dev/ui` + picsum host), TD-012 (interim card actions), TD-013 (vendor bundle size).
**Open risks:** R-001 (COD abuse), R-005 (DB region latency), R-006 (payment/inventory races), R-013/R-016 (CWV/verification not CI-gated), R-014/R-015 (CSP, analytics durability).

---

## 16. Recommended M2 Priorities

1. **Cart & Checkout (the revenue path)** — cart domain + persistence, checkout, **COD + Khalti** behind a payment-provider interface, order creation, inventory decrement with **stock reservation + idempotency** (R-006), order emails. This is the milestone that turns the storefront into a business.
2. **Wire the analytics adapter + consent** (TD-015) — connect PostHog (or chosen provider) and a consent gate so the funnel we instrumented in M1 actually captures data before/at launch.
3. **Close the loop on card actions** (TD-012) — real add-to-cart/wishlist once cart/account exist.
4. **CI hardening** — Lighthouse budgets + Playwright a11y/e2e smoke (TD-016, TD-002); nonce-based CSP, report-only first (TD-014).

---

## 17. Lessons Learned

- **Server-first + cross-cutting concerns need explicit patterns.** Analytics on server-rendered pages doesn't "just work" — the island/delegation/seed patterns (ADR-0008) were necessary to avoid either coupling to a vendor or collapsing the server-rendering win.
- **Typecheck ≠ runtime for the RSC boundary.** Passing a function to a client component is a *runtime* serialization error; only real-browser QA caught it. Keep browser verification as a gate, not an afterthought.
- **A "no-op" can still be honest.** The `window`-buffer adapter is a real, inspectable sink — not a fake — which let us verify the full pipeline today without pulling in a third-party SDK or any privacy surface prematurely.
- **Denormalize deliberately, cache deliberately.** The B2 aggregates and B6 caching are what make the 1M-users answer "yes" for the read path; retrofitting either would have been painful.

---

## 18. Overall Score & Verdict

| Dimension | Score |
|-----------|-------|
| Architecture | 9.5 |
| Product | 9.0 |
| Testing | 8.5 |
| Accessibility | 9.0 |
| Performance | 9.0 |
| SEO | 9.5 |
| Analytics | 9.0 |
| Security | 9.0 |
| Maintainability / DX | 9.5 |
| Scalability | 9.0 |
| **Overall** | **92 / 100** |

**Verdict: GO for M2.** M1 is a production-quality discovery storefront on a clean, scalable foundation. The gaps that remain are the *right* gaps for this stage — transactional features (M2), a connected analytics sink, and CI-gated CWV/CSP — all documented, none hidden. Proceed to M2 (Cart & Checkout), sequencing the analytics-adapter wiring alongside it so launch has real funnel data.
