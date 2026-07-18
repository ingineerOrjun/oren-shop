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
