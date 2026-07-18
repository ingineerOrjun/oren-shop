# Risk Register

Reviewed when major features are added. Likelihood/Impact: Low / Med / High.

| ID | Risk | Likelihood | Impact | Mitigation | Status |
|----|------|-----------|--------|------------|--------|
| R-001 | **COD abuse/abandonment** — fake orders, refuse-on-delivery | High | High | Phone/OTP verification, COD value caps, address heuristics, per-customer COD reputation | Open — controls due before scale |
| R-002 | **Scope creep** — trying to build Amazon at once | High | High | Milestone gating; revenue-first sequencing (M2); backlog discipline | Mitigating |
| R-003 | **Solo-dev bus factor** — single point of knowledge | Med | High | Thorough docs (`docs/`), ADRs, readable code, conventional commits | Mitigating |
| R-004 | **Khalti integration dependency** — API/policy changes, downtime | Med | Med | Abstract payments behind a provider interface; COD as always-available fallback | Planned (M2) |
| R-005 | **DB latency to Nepal** — provider region far from users | Med | Med | Choose Postgres region near users (Singapore/Mumbai); CDN for static; edge caching | To evaluate at deploy |
| R-006 | **Payment/inventory race conditions** — oversell, double-charge | Med | High | DB transactions, stock reservation, idempotency keys on payment callbacks | Planned (M2) |
| R-007 | **Secrets leakage** — keys in repo/logs | Low | High | Env-only secrets, `.gitignore` enforced, no secret logging, rotate on exposure | Controlled |
| R-008 | **Search quality** — Postgres FTS relevance/typo tolerance below expectation | Med | Med | Weighted `tsvector` + `pg_trgm`; measure zero-result rate; defined Meilisearch trigger | Planned (M1) |
| R-009 | **Faceted-URL crawl bloat** — filter combos create duplicate/thin pages | Med | Med | Canonical rules; index only whitelisted facets; `noindex` multi-facet/search (SEO doc) | Planned (M1) |
| R-010 | **Mobile filter overload** — power-filter UX overwhelms casual mobile users | Med | Med | Bottom-sheet, sensible defaults, active-count, one-tap clear | Planned (M1) |
| R-011 | **Weak trust → high bounce** — first-time Nepali visitors distrust new store | High | High | Reviews, COD/secure badges, real imagery, delivery clarity near buy box | Planned (M1) |
| R-012 | **Thin launch catalog** — store feels empty | Med | Med | Seed meaningful categories/products; graceful empty states; curated collections | Planned (M1) |
| R-013 | **CWV regressions** — image/JS bloat breaks LCP/CLS budgets | Med | High | `sharp` + fixed aspect ratios; perf as a release gate; measure p75 mobile | Planned (M1) |
