# ADR-0012 — Khalti online payment: stock reservation + idempotent verification

- **Status:** Accepted
- **Date:** 2026-07-24

## Context
COD has been the only completable payment since M2-B2 (Khalti was a fail-fast stub). M2-B4 wires Khalti — a redirect gateway with an asynchronous confirm — which introduces a window between order creation and payment. That window is the whole problem: we must not sell stock we might not get paid for, must not oversell, must not create duplicate/paid orders on a replayed callback or a retry, and must never trust the browser redirect. This is the highest-risk revenue feature so far.

## Decision

1. **Two-phase stock for gateway orders; COD unchanged.** A `PaymentProvider` already declares its `settlement`. COD (`on_delivery`) **sells** immediately (M2-B2 behaviour). Khalti (`gateway`) **reserves**: checkout increments `stockReserved` (never `stockOnHand`) and holds it. On verified payment the reservation is **committed** (reserved → sold); on failure/expiry it's **released** (back to available). Reserve/commit/sell are oversell-safe (atomic conditional updates).

2. **Inventory writes are centralized.** A new `features/inventory/server/inventory.repository` owns `reserve` / `commit` / `release` / `sell` / `restock`, each taking the caller's Prisma `tx` so stock changes stay atomic with the order/payment writes. Every change writes the ledger: `RESERVATION` → `COMMIT`/`RELEASE`, plus `SALE` (COD) and `RETURN` (cancel of a committed sale). This removes the duplicated stock logic that had grown across checkout + orders.

3. **A dedicated `features/payment` feature** owns the gateway lifecycle behind a `KhaltiGateway` abstraction (real ePayment API + a **local mock** used when `KHALTI_SECRET_KEY` is unset, mirroring the email log fallback — so the full flow is verifiable without live credentials). `initiate` starts a session and stores the pidx; `verify` looks the payment up (server-to-server, **never trusting the callback**) and settles it.

4. **Settlement is idempotent, retry-safe, and duplicate-callback-proof** via a conditional update (CAS) on the payment status. Inside one transaction: `UPDATE payment SET status=PAID WHERE status=PENDING` (or `FAILED`) — only the request that flips PENDING wins and does the stock commit/release + order status change; every replay/race is a no-op that returns the settled state. Verified in `scripts/payment-smoke.ts`.

5. **Security by verification, not by trusting the redirect.** The callback carries only a pidx; the authoritative status comes from the lookup. Before committing, the gateway's reported amount **and** currency are checked against the order — a mismatch fails the payment (tamper protection). Order/payment ownership for customer actions (retry/cancel) is enforced by the order-access cookie (404, no enumeration).

6. **15-minute reservation expiry.** A pending gateway payment records `reservationExpiresAt`. `releaseExpiredReservations` re-verifies each expired hold with the gateway (so a late completion is honored, not wrongly voided) and releases the rest. It runs lazily at checkout and is callable by a scheduler.

7. **Order + payment lifecycle.** A Khalti order is created `PENDING` with reserved stock and **no** order-received email; on payment success it becomes `CONFIRMED` and sends `PAYMENT_SUCCESSFUL` (the receipt); on failure/expiry it becomes `CANCELLED` and sends `PAYMENT_FAILED`/`PAYMENT_EXPIRED`. All deduped by the email feature. Customers can **retry** (fresh session on the held reservation) or **cancel** (release + cancel). Admin + customer see payment status, gateway ref (pidx), and transaction id.

## Consequences
- **+** Oversell, double-charge, and duplicate-order — the R-006 risks — are closed for the gateway path too: reserve holds stock, the CAS commits/releases exactly once, and amount verification blocks tampering. Test + smoke verified.
- **+** COD is untouched (regression-verified by `checkout-smoke`); the two paths share one inventory ledger.
- **+** The gateway seam + mock make the flow fully testable now and swap to live Khalti by setting one env var; eSewa/PayPal reuse the same shape.
- **−** No live Khalti key in this environment, so real delivery/settlement is exercised via the mock gateway (documented). Set `KHALTI_SECRET_KEY` for production.
- **−** Expiry release is lazy/callable, not truly scheduled — a cron/queue must call `releaseExpiredReservations` in production (a held reservation otherwise frees on the next checkout).
- **−** Retry re-initiates on the same held reservation; if the reservation already expired/released, retry returns not-retriable and the customer re-checks-out (acceptable).

## Alternatives considered
- **Sell immediately for Khalti too (like COD):** would sell stock before payment confirms — refund/restock churn and oversell risk on abandonment. Rejected; reserve-then-commit is correct for an async gateway.
- **Trust the callback's status/amount:** the classic gateway vulnerability. Rejected — always verify via lookup.
- **A new payment status for "expired":** `FAILED` + the `PAYMENT_EXPIRED` email conveys it without another enum value. Kept it simple.
- **Reuse `orders.updateStatus` for payment settlement:** it opens its own transaction and only handles committed-stock cancellation — it can't commit a reservation atomically with the status change. The payment repository does the settlement transaction itself (sharing the `writeStatusChange` helper).
