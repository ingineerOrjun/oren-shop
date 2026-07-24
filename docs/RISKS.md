# Risk Register

Reviewed when major features are added. Likelihood/Impact: Low / Med / High.

| ID | Risk | Likelihood | Impact | Mitigation | Status |
|----|------|-----------|--------|------------|--------|
| R-001 | **COD abuse/abandonment** — fake orders, refuse-on-delivery | High | High | Phone/OTP verification, COD value caps, address heuristics, per-customer COD reputation | Open — controls due before scale |
| R-002 | **Scope creep** — trying to build Amazon at once | High | High | Milestone gating; revenue-first sequencing (M2); backlog discipline | Mitigating |
| R-003 | **Solo-dev bus factor** — single point of knowledge | Med | High | Thorough docs (`docs/`), ADRs, readable code, conventional commits | Mitigating |
| R-004 | **Khalti integration dependency** — API/policy changes, downtime | Med | Med | Abstract payments behind a provider interface; COD as always-available fallback | Planned (M2) |
| R-005 | **DB latency to Nepal** — provider region far from users | Med | Med | Choose Postgres region near users (Singapore/Mumbai); CDN for static; edge caching | To evaluate at deploy |
| R-006 | **Payment/inventory race conditions** — oversell, double-charge | Med | High | **M2-B2 RESOLVED for COD**: order creation is one interactive transaction with an **atomic conditional stock decrement** (updateMany WHERE stockOnHand ≥ qty → count≠1 rolls back) — a losing race can't oversell; **idempotency** via unique `Payment.idempotencyKey` prevents duplicate orders. Verified in `scripts/checkout-smoke.ts`. Async-gateway reservation (Khalti) added when that flow is wired | 🟢 Closed for COD (M2-B2); revisit for the gateway hold |
| R-007 | **Secrets leakage** — keys in repo/logs | Low | High | Env-only secrets, `.gitignore` enforced, no secret logging, rotate on exposure | Controlled |
| R-008 | **Search quality** — Postgres FTS relevance/typo tolerance below expectation | Med | Med | Weighted `tsvector` + `pg_trgm`; measure zero-result rate; defined Meilisearch trigger | Planned (M1) |
| R-009 | **Faceted-URL crawl bloat** — filter combos create duplicate/thin pages | Med | Med | Canonical rules; index only whitelisted facets; `noindex` multi-facet/search (SEO doc) | Planned (M1) |
| R-010 | **Mobile filter overload** — power-filter UX overwhelms casual mobile users | Med | Med | Bottom-sheet, sensible defaults, active-count, one-tap clear | Planned (M1) |
| R-011 | **Weak trust → high bounce** — first-time Nepali visitors distrust new store | High | High | Reviews, COD/secure badges, real imagery, delivery clarity near buy box | Planned (M1) |
| R-012 | **Thin launch catalog** — store feels empty | Med | Med | Seed meaningful categories/products; graceful empty states; curated collections | Planned (M1) |
| R-013 | **CWV regressions** — image/JS bloat breaks LCP/CLS budgets | Med | High | `sharp` + fixed aspect ratios; perf as a release gate; measure p75 mobile | 🟡 Mitigated M1 (server grid, cached reads, warm TTFB ~40 ms); **Lighthouse/field data not yet gated in CI (TD-016)** |
| R-014 | **No strict CSP** — reflected/stored XSS has fewer guardrails | Low | Med | Baseline headers shipped (B7); nonce-based CSP in M2 before auth/checkout; no `dangerouslySetInnerHTML` except the escaped JSON-LD serializer | Open (TD-014) |
| R-015 | **Analytics not durably captured** — events buffer to `window` until a provider adapter is wired; buffered events lost on unload | Med | Low | Adapter seam ready (ADR-0008); wire PostHog + consent before relying on funnels; pre-launch there is no business dependence on the data yet | Open (TD-015) |
| R-016 | **Browser/CWV verification is manual** — no automated e2e or Lighthouse in CI | Med | Med | B7 QA done via preview MCP (real browser, console clean, events verified); add Playwright + Lighthouse CI in M2 | Open (TD-002, TD-016) |
| R-017 | **Guest-cart table growth** — abandoned guest carts accumulate with no TTL/GC | Low | Low | `Cart.updatedAt` supports an age-based sweep; add a scheduled cleanup + index before scale (TD-017); httpOnly cookie is 60-day | Open (TD-017) |
| R-018 | **Cart requires JavaScript** — optimistic client cart is not server-rendered | Low | Low | Acceptable for a cart surface; catalog/PDP (the SEO-critical pages) remain server-rendered; graceful (empty) until hydrated | Accepted |
| R-019 | ~~No order-confirmation email/receipt~~ | Med | Med | **M2-B3 RESOLVED**: transactional emails (received/confirmed/shipped/delivered/cancelled) with a no-duplicate guarantee + account order history/detail. Real delivery pending `RESEND_API_KEY` (pipeline verified via log provider) | 🟢 Mitigated (M2-B3); enable Resend key for prod |
| R-021 | **Admin shared-secret gate** — single token, no per-user actor/audit, no RBAC; a leaked token grants full admin | Med | High | httpOnly cookie, fail-closed in prod; **replace with Better Auth + Role/Permission RBAC in M3**; rotate token on exposure; not exposed to customers | Open (M3) — foundation only |
| R-022 | **Email delivery not durable** — in-process fire-and-forget queue; a crash between order write and send loses the email (record shows no SENT row → retryable) | Med | Med | Dedup + record make retries safe; move to a durable queue (Redis/BullMQ/Cloud Tasks) before scale; a sweep can resend un-SENT emails | Open (TD-024) |
| R-020 | **COD abuse via checkout** — no phone verification (OTP) or COD caps on order placement yet | High | Med | Nepali-mobile format validation now; couriers call to confirm; OTP + COD value caps + reputation are R-001 controls due before scale | Open (ties to R-001) |
