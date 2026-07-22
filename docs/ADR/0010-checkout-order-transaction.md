# ADR-0010 — Checkout: server-authoritative order transaction, oversell guard, idempotency

- **Status:** Accepted
- **Date:** 2026-07-19

## Context
M2-B2 turns a cart into a paid order — the first revenue-critical flow. It must never oversell, never create a duplicate order on a retry, never trust a client-supplied price, and settle Nepal-first (COD now, Khalti gateway later). The schema already had `Order`, `OrderItem`, `Payment`, `InventoryMovement`, and variant `stockOnHand`/`stockReserved` (M0 v1) — so this is about *behavior and boundaries*, not new tables. No migration was needed.

## Decision

1. **Server computes everything financial.** The request carries only `{ address, paymentMethod, idempotencyKey }`. Prices come from live variant rows, shipping from the shipping provider, totals from `computeCartTotals` (single source of truth). Tampered amounts are impossible by construction — there is no client total to trust.

2. **One interactive transaction converts cart → order** (`checkoutRepository.createOrder`): read cart items → snapshot `Order` + `OrderItem`s → **atomically** decrement stock → write the `InventoryMovement` ledger (SALE) → record `Payment` → clear the cart. Any throw rolls the whole thing back — no partial orders, no stock drift. Reading the cart items *inside* this transaction (rather than via the cart feature) is deliberate: the conversion + cart-clear must be atomic.

3. **Oversell guard = a conditional atomic decrement** (resolves R-006 / TD-018):
   ```
   updateMany({ where: { id, deletedAt: null, stockOnHand: { gte: qty } }, data: { stockOnHand: { decrement: qty } } })
   // count !== 1 → throw OUT_OF_STOCK → rollback
   ```
   Two orders racing for the last unit: one matches, the other matches 0 rows and rolls back. Verified in `scripts/checkout-smoke.ts`.

4. **COD decrements directly; reservation is for gateways.** A COD order is placed and committed synchronously, so there is no payment window to *hold* stock across — reserve and decrement collapse into the single SALE decrement above (`Payment` starts `PENDING`, marked `PAID` on delivery). `stockReserved` + `RESERVATION`/`RELEASE` movements are reserved for the asynchronous gateway flow (Khalti) where stock must be held between initiate and callback.

5. **Idempotency via `Payment.idempotencyKey` (unique)** — no new column. A fast pre-check returns the existing order for a repeated key; the unique constraint also catches a concurrent double-submit (the loser's insert throws `P2002` → we return the winner's order). The client mints one key per checkout attempt and reuses it across retries.

6. **Payment is a provider abstraction.** `PaymentProvider` (id, Prisma method, settlement, initial status, `assertUsable`) is resolved from a registry; the service never branches on method. `CODProvider` is fully usable; `KhaltiProvider` is a stub whose `assertUsable` throws **before** any order is created — so selecting Khalti fails fast and cleanly, never a fake/paid order. eSewa/PayPal implement the same interface later.

7. **Shipping is a provider abstraction** (`ShippingProvider` → fee + ETA), launching as a flat rate by zone (Kathmandu Valley vs outside), reusing the catalog's single source of truth for valley membership + ETA so shipping and PDP delivery never diverge.

8. **Guest order access via an httpOnly cookie.** A guest order has no user to authenticate; the confirmation is gated by an httpOnly cookie listing the order numbers this browser created, so numbers can't be enumerated. A logged-in owner is also authorized once accounts land (M3).

## Consequences
- **+** No oversell, no duplicate orders, no price tampering — the three revenue-integrity risks, closed and test-verified.
- **+** COD (the launch method) is fully functional end-to-end; the gateway seam is real, so Khalti drops in without touching the checkout service.
- **+** No schema change / migration — the M0 model fit, again.
- **−** COD orders don't reserve stock across a payment window (there is none); the gateway flow will add reservation when wired (documented).
- **−** Tax is 0 (VAT not enabled) and coupons aren't applied at checkout yet (engine exists; wiring is M5) — both are explicit, not omissions.
- **−** Order number uses a random token with collision-retry rather than a monotonic sequence — simplest correct choice at launch volume.

## Alternatives considered
- **Compute totals/shipping on the client and trust them:** a price-tampering hole. Rejected — server recomputes.
- **Reserve then decrement in two steps for COD:** adds a reservation with no payment window to protect — complexity with no benefit for synchronous COD. Deferred to the gateway flow.
- **A dedicated `Order.idempotencyKey` column (+ migration):** cleaner conceptually, but `Payment.idempotencyKey` already exists, is unique, and is created 1:1 with the order in the same transaction. Reused it; no migration.
- **Non-transactional order creation with compensating cleanup:** fragile (partial orders, stock drift on failure). Rejected for a single interactive transaction.
