# M2-B2 — Checkout

Reference doc for the checkout flow. Decision record: [ADR-0010](ADR/0010-checkout-order-transaction.md).

## Overview

The first revenue flow: **Cart → Review → Address → Delivery → Payment → Order → Confirmation**. Everything financial is server-authoritative; Cash on Delivery is fully live; Khalti is a gateway-shaped stub. Built as `src/features/checkout/`, mirroring catalog/cart layering. **No schema change** — the M0 `Order`/`OrderItem`/`Payment`/`InventoryMovement` models already fit.

## Architecture

```
checkout/
  domain/       address (ShippingAddress + Nepali phone), nepal (provinces), shipping (provider + flat rate),
                order-number (pure formatter)
  payment/      provider (interface), cod (full), khalti (stub), registry
  server/       checkout.repository.ts (ONLY Prisma consumer — the order transaction),
                checkout.service.ts (orchestration), session.ts (guest order-access cookie), mappers.ts
  validation/   schemas.ts (zod — address + request)
  lib/          errors.ts (CheckoutError taxonomy), api-contract.ts (wire shapes + envelope)
  components/   checkout-flow (wizard), address-form, order-summary-aside
  index.ts
```

Reused (not duplicated): `computeCartTotals` (totals), `computeLineTotal`, cart session (`getSessionCart`), `availableStock`, `estimateDelivery`/`isValleyDistrict` (catalog), `formatNPR`, `PAYMENT_METHODS`, order-status domain, and the design-system `CheckoutStepper`/`PaymentMethodCard`/`OrderSummary`/`TotalsBreakdown`/`Field`/`Select`.

## Order-creation transaction

`checkoutRepository.createOrder` runs **one interactive transaction**:

1. Read the cart's items (with variant price, sku, vendor, options) — inside the tx, so the read + write + cart-clear are atomic.
2. Filter purchasable (active, non-deleted); empty → `EMPTY_CART`.
3. Snapshot `Order` (totals from `computeCartTotals(lines, { shippingPaisa })`, shipTo\* from the address) + `OrderItem`s (title/variant/sku/price snapshots — immutable).
4. **Atomic stock decrement** per line (oversell guard, below) + `InventoryMovement` (reason `SALE`, `reference = orderId`).
5. `Payment` (method, `PENDING`, amount = grand total, `idempotencyKey`).
6. Clear the cart (`deleteMany` items).

Any throw rolls the whole thing back — no partial orders, no stock drift.

## Oversell guard (resolves R-006 / TD-018)

```ts
const dec = await tx.productVariant.updateMany({
  where: { id, deletedAt: null, stockOnHand: { gte: qty } },
  data: { stockOnHand: { decrement: qty } },
});
if (dec.count !== 1) throw new CheckoutError("OUT_OF_STOCK", …); // → rollback
```

The `WHERE stockOnHand >= qty` makes the decrement conditional and atomic in Postgres. Two orders racing for the last unit: one updates 1 row, the other updates 0 → throws → rolls back. **Verified**: `scripts/checkout-smoke.ts` drains stock below the cart quantity and asserts `OUT_OF_STOCK`, **0 orders created**, stock unchanged.

**COD vs reservation:** a COD order commits synchronously — there's no payment window to *hold* stock across, so reserve + decrement collapse into the single `SALE` decrement (`Payment` starts `PENDING`, `PAID` on delivery). `stockReserved` + `RESERVATION`/`RELEASE` movements are reserved for the async gateway (Khalti) flow.

## Idempotency

Enforced by the unique `Payment.idempotencyKey` (no new column). A fast pre-check (`findByIdempotencyKey`) returns the existing order for a repeated key; the unique constraint also catches a concurrent double-submit (`P2002` → return the winner's order). The client mints one key per checkout attempt (`crypto.randomUUID`) and reuses it across retries. **Verified**: replay returns the same order, one payment row, no double-decrement.

## Payment abstraction

`PaymentProvider` = `{ id, prismaMethod, settlement, initialStatus, assertUsable() }`, resolved from a registry — the service never branches on method.
- **CODProvider**: `on_delivery`, `PENDING`, always usable.
- **KhaltiProvider**: `gateway`, `assertUsable()` **throws `PaymentUnavailableError` before any order is created** — selecting Khalti fails fast, never a fake/paid order. Wiring the real gateway (initiate → redirect → verify + reservation) needs no checkout-service change.

## Shipping

`ShippingProvider.quote({ district }) → { zone, feePaisa, minDays, maxDays, etaLabel }`. Launch provider `flatRateNepalProvider`: Kathmandu Valley **Rs 100** / outside **Rs 150**, reusing the catalog's `isValleyDistrict` + `estimateDelivery` (single source of truth for the valley zone + ETA). A courier-API provider implements the same interface later.

## Address + validation

`ShippingAddress` mirrors the `Order` shipTo\* snapshot (province/district/municipality/ward/street/landmark). The **same zod schema validates client and server** (`shippingAddressSchema`): required fields, one of the 7 Nepal provinces, and a **Nepali mobile** (`normalizeNepaliPhone`: 10 digits starting 96/97/98, optional +977 prefix stripped). The form is normalized before submit (canonical phone, empty optionals dropped).

## Security

- **Server recomputes everything** (prices, shipping, totals) from live data — the request carries only address + method + idempotency key, so tampered amounts are impossible.
- **Rejects**: tampered totals (not accepted at all), unavailable inventory (atomic guard → rollback), unusable payment method (fails before order), invalid address (zod). Coupons aren't applied yet (M5).
- **Guest order access**: confirmation gated by an **httpOnly** cookie listing this browser's order numbers — no enumeration (**verified 404** for a non-owned number). Order-access cookie is JS-invisible (verified).
- Parameterized Prisma throughout; unexpected errors return a generic 500 (no internal leak); no sensitive logs.
- **Deferred**: rate limiting (TD-019, M6); phone OTP + COD caps (R-020 / R-001).

## Performance

- Order creation is a single transaction (a handful of indexed writes) — no N+1.
- `/checkout` is a thin server guard (empty cart → redirect) over the client wizard, which reads live cart context (no extra fetch). Shipping is previewed with a pure client quote (no round-trip).
- `/order/[orderNumber]` is a server-rendered confirmation (one indexed read). After placing an order the client hard-navigates so the cart context resets cleanly.

## Testing

- **Domain**: address (phone normalize/format), shipping (zones/fees/ETA), order-number.
- **Payment**: COD usable, Khalti stub throws, registry resolves/rejects.
- **Validation**: address + request schemas (phone, province, method, idempotency key).
- **Mappers**: cart-row → order line + immutable snapshot, enum maps.
- **API** (`/api/checkout`): 201 create / 200 replay, 422 validation, `CheckoutError`→status, no-leak 500.
- **Component**: address form (a11y via jest-axe, validation, normalized emit).
- **Transaction / rollback / idempotency / oversell**: `scripts/checkout-smoke.ts` against the live DB (happy path + replay + oversell-rollback, with cleanup).
- **Browser**: full flow (Review→Address→Delivery→Payment→Order→Confirmation), COD order Rs 8,099, cart cleared, httpOnly order cookie, access-control 404, empty-cart guard, light/dark, mobile/desktop, no console/hydration errors.

Total suite: **362 tests** (+40), 0 skipped.

## Known limitations (all tracked)

- **Khalti is a stub** (TD-020) — COD only completes a checkout today.
- **No confirmation email / order history** (TD-021, R-019) — the confirmation page + access cookie are the only receipt until M2-B3 (email) / M3 (accounts).
- **Coupons not applied at checkout; tax 0** (TD-023) — engine exists; wiring is M5 / when VAT is enabled.
- **Order numbers are random + retry**, not sequential (TD-022).
- **No rate limiting / phone OTP / COD caps** yet (TD-019, R-020).
