# ADR-0009 — Cart foundation (guest-first, server-authoritative, optimistic UI)

- **Status:** Accepted
- **Date:** 2026-07-19

## Context
M2 begins the purchasing flow; the cart is its foundation and must serve guests today, authenticated users later (M3), survive to checkout (M2-B2), and be safe against price/stock tampering. The data model already had `Cart` + `CartItem` (M0 v1) — notably `CartItem` carries **no price**, and totals math (`computeCartTotals`) already lived in the API-first domain layer (`@/domain/cart`). So this ADR is about *behavior and boundaries*, not new tables.

## Decision

**Feature-driven module `src/features/cart/`** with the standard layering (UI → domain → repository → Prisma). Key choices:

1. **Server is authoritative for money and stock.** The wire only ever carries a `variantId` + `quantity`. Prices come from the live `ProductVariant`; quantities are clamped to live availability (`inventory.availableStock`); totals are always derived server-side via `computeCartTotals`. There is nothing on a cart line for a client to tamper with. `CartItem` intentionally stores no price (a line is always re-priced from the catalog).

2. **Reuse the single sources of truth.** Totals stay in `@/domain/cart` (not re-implemented in the feature); the feature adds only the *mutation/validation* operations (`addLine`, `changeLineQuantity`, `mergeLines`, `validateInventory`, …) as pure functions. The **same** operations run on the client (optimistic) and inform the server, so the two never diverge in logic.

3. **Guest-first identity via an httpOnly cookie.** A guest cart is keyed by `Cart.sessionToken`, minted into an httpOnly `oren_cart` cookie on first write. httpOnly means XSS can't read the token, and it rides same-origin API calls automatically. `mergeGuestIntoUser` (summing shared variants, clamped to stock, then deleting the guest cart) is built now so M3 sign-in "just works".

4. **Optimistic client, reconciled with the server.** `CartProvider`/`useCart` apply an optimistic line set immediately (instant add/step/remove), fire the request, then replace state with the authoritative payload — reverting on failure. Fast perceived performance without trusting the optimistic numbers.

5. **Repository is the only Prisma consumer; a thin service orchestrates.** Route handlers stay tiny (parse → service → envelope). `validateStock` runs on every load/mutation, so a stored cart never holds an unbuyable quantity (out-of-stock lines dropped, over-stock lines capped, changes reported for messaging).

6. **Reuse the M0 design system.** `CartItem`, `QuantitySelector`, `EmptyState`, `CouponInput`, `Sheet` already existed against domain types — the feature wires them to live data rather than rebuilding. New client pieces are thin (trigger, drawer, page content).

## Consequences
- **+** Tamper-proof pricing/stock; the API surface is minimal and fully zod-validated.
- **+** Guest→user continuity is designed in, not bolted on later.
- **+** Optimistic UX with a single, shared operation set — no client/server logic drift.
- **+** No new tables/migration; the M0 schema already fit (validates the "marketplace-ready v1" modeling).
- **−** True stock **reservation** (holding units during checkout) is deliberately out of scope here — carts validate against *available* stock but don't reserve. Oversell under high concurrency is possible until reservation + idempotency land in checkout (M2-B2, R-006).
- **−** The cart requires JavaScript (optimistic client). Acceptable for a cart; SSR/no-JS is not a goal for this surface.
- **−** Coupons are captured (intent + code length) but not redeemed yet — the discount engine (`computeCouponDiscount`) exists; wiring is M5.

## Alternatives considered
- **localStorage-only guest cart:** no server truth, can't validate stock/price, can't merge cleanly on sign-in, lost across devices. Rejected — the cart must be server-authoritative.
- **Store unit price on `CartItem`:** enables a price-tampering / stale-price surface and duplicates the catalog's source of truth. Rejected; re-price live.
- **Full stock reservation now:** correct eventually, but reservation belongs with the checkout transaction (idempotency, payment races). Building it here would be premature and half a solution. Deferred to M2-B2 (documented in TECH_DEBT/RISKS).
