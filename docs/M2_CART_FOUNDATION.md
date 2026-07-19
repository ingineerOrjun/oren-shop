# M2-B1 — Cart Foundation

Reference doc for the shopping cart shipped in M2-B1. See [ADR-0009](ADR/0009-cart-foundation.md) for the decision record.

## Overview

A production-grade cart that works for guests today and authenticated users later, with server-authoritative pricing and stock, an optimistic client, a mini-cart drawer, and a full `/cart` page. Revenue-flow foundation — checkout (address → payment → order) follows in M2-B2.

## Architecture

Feature-driven module `src/features/cart/`, standard layering (UI → domain → repository → Prisma):

```
cart/
  domain/        operations.ts (pure add/remove/quantity/merge/validate), types.ts (bounds, stock, issues)
  server/        cart.repository.ts (ONLY Prisma consumer), cart.service.ts (orchestration), mappers.ts, session.ts (guest cookie)
  client/        cart-context.tsx (CartProvider + useCart: optimistic, reconcile, revert)
  components/     cart-trigger, cart-drawer, cart-page-content, cart-summary-panel, cart-lines, empty-cart, coupon-field, checkout-button
  lib/            errors.ts (CartError taxonomy), api-contract.ts (wire shapes + envelope)
  validation/     schemas.ts (zod)
  index.ts        server/domain/types barrel (client pieces imported directly, per catalog convention)
```

**Single sources of truth (reused, not duplicated):**
- Totals: `computeCartTotals` / `computeLineTotal` in `@/domain/cart` (M0 API-first layer).
- Buyable stock: `availableStock` in `@/features/inventory`.
- Discount math: `computeCouponDiscount` in `@/domain/coupon` (wired in M5).

The feature adds only the pure **mutation/validation operations** (`addLine`, `removeLine`, `changeLineQuantity`, `validateQuantity`, `mergeLines`, `validateInventory`, `countItems`) — the same functions run client-side (optimistic) and server-side, so logic never diverges.

## Data model

No schema change — `Cart` and `CartItem` (M0 data model v1) already fit:

- `Cart(id, userId?, sessionToken? @unique, currency, createdAt, updatedAt)` — `userId` null for guests; `sessionToken` is the guest identity.
- `CartItem(id, cartId, variantId, quantity, timestamps)` — `@@unique([cartId, variantId])`; **no price column** (a line is always re-priced live from `ProductVariant`, so there's nothing to tamper with).

Lines are keyed by `variantId` (the purchasable unit). A cart never persists an unpurchasable line — deleted variants / archived products are filtered on read.

## Guest cart strategy

- First write mints a random token (`crypto.randomUUID()`) stored in an **httpOnly** `oren_cart` cookie (`sameSite=lax`, `secure` in prod, 60-day max-age).
- httpOnly ⇒ JS can't read the token (XSS-safe; **verified in-browser** that `document.cookie` does not expose it); it rides same-origin API calls automatically.
- `GET /api/cart` never creates a cart — an unknown visitor gets an empty payload. Writes create-on-demand.

## Merge strategy (guest → user)

`cartRepository.mergeGuestIntoUser(sessionToken, userId)` (built now, activated at sign-in in M3):
1. Load the guest cart; find or create the user's cart.
2. For each guest line, `addItem` into the user cart — shared variants **sum** (clamped to stock), guest-only lines move over, variants that went unavailable are skipped.
3. Delete the guest cart. Idempotent-safe: a missing guest cart just returns/ensures the user cart.

Pure merge logic (`mergeLines`) is unit-tested; the repository path is exercised by `scripts/cart-smoke.ts`.

## Inventory validation

- Every read/mutation runs `validateStock`: out-of-stock lines are **removed**, over-stock lines are **capped** to availability, and each adjustment is reported as an `InventoryIssue` (surfaced to the shopper via a toast: "1 item sold out").
- Writes re-check purchasability (`requirePurchasableVariant`) and clamp quantity to live availability; quantities are also bounded `[1, 99]` before stock is consulted.
- **Not** reservation: the cart checks *available* stock but doesn't hold units. Reservation (via the `InventoryMovement` RESERVATION/RELEASE ledger) belongs to the checkout transaction — M2-B2 (TD-018, R-006).

## API

Envelope: `{ ok: true, data: CartPayload }` / `{ ok: false, error: { code, message } }`. `CartPayload = { id, lines, totals, issues }`. All responses `Cache-Control: no-store`.

| Method | Route | Body | Purpose |
|--------|-------|------|---------|
| GET | `/api/cart` | — | Current cart (reconciled + totalled) |
| POST | `/api/cart` | `{ variantId, quantity }` | Add item (merges with existing) |
| PATCH | `/api/cart` | `{ variantId, quantity }` | Set line quantity (0 removes) |
| DELETE | `/api/cart` | — | Clear the cart |
| DELETE | `/api/cart/item` | `{ variantId }` | Remove one line |

Every write is zod-validated; the body only ever carries a variant id + quantity. `CartError` maps to a stable code + HTTP status (`VARIANT_UNAVAILABLE`→422, `OUT_OF_STOCK`→409, `CART_NOT_FOUND`→404); unexpected errors return a generic 500 with no internal leakage.

## Client (optimistic UI)

`CartProvider`/`useCart`:
- Hydrates once from `GET /api/cart` on mount.
- `addItem`/`updateQuantity`/`removeItem`/`clear` apply an optimistic line set immediately (using the shared domain ops), fire the request, then replace state with the authoritative server payload — **reverting to the pre-mutation snapshot on failure** (with an error toast).
- Exposes derived `totals` (via `computeCartTotals`) and `itemCount` (the header badge), plus drawer open state.
- Fires analytics through `track()`: `item_added`, `item_removed`, `quantity_changed`, `cart_cleared`, `cart_viewed`, `coupon_attempted`, `checkout_started`.

## UI

- **Header** `CartTrigger` — live item-count badge; opens the mini-cart.
- **Mini-cart drawer** (`Sheet`) — mounted once at the app root, opens on add; editable lines + subtotal + checkout CTA + "view full cart". Accessible (focus trap, Esc, labelled).
- **`/cart` page** — static server shell (heading, suggested products, recently-viewed) + client cart (skeleton → empty → two-column lines + summary). Not indexed.
- Reuses M0 design-system `CartItem`, `QuantitySelector`, `EmptyState`, `CouponInput`. Subtotal only (not a final "total") pre-checkout — shipping/taxes are finalized at checkout.

## Performance

- Cart reads are per-visitor → uncached, a single indexed query (`Cart` by `sessionToken`/`userId`, items included) mapped to domain lines.
- Optimistic updates give instant add/step/remove; the badge count comes from context (no per-page round-trip).
- Product cards / the `/cart` shell stay server-rendered; only thin cart islands hydrate.

## Security

- **Server-authoritative**: client sends only variant id + quantity; prices, labels, and totals are always derived server-side. `CartItem` stores no price — no tampering surface.
- **httpOnly guest cookie** (JS-invisible, verified); no PII in analytics (ids/lengths/counts only).
- **Parameterized** Prisma throughout; every request zod-validated (charset/length-bounded ids, bounded quantities).
- No sensitive logs (tokens never logged); unexpected errors don't leak internals.
- **Deferred**: rate limiting on `/api/cart` (TD-019, M6); CSRF beyond `sameSite=lax` (with auth, M3).

## Testing

- **Domain** (`operations.test.ts`) — add/merge/clamp/remove/quantity/mergeLines/validateInventory, immutability.
- **Mapper** (`mappers.test.ts`) — variant-row → line, label ordering, purchasability, image fallback, stock cap.
- **Validation** (`schemas.test.ts`) — quantity bounds, id charset/length, injection-shaped input rejected.
- **API** (`route.test.ts` ×2) — envelope, 422 on bad input, `CartError`→status mapping, no-internal-leak on 500.
- **Client** (`cart-context.test.tsx`) — hydrate, optimistic add reconciled to server truth, revert-on-error, clear, provider guard.
- **Repository** — verified end-to-end against the live DB via `scripts/cart-smoke.ts` (create → add → stock-clamped merge → update → validate → remove → typed error → guest→user merge, with cleanup), matching the catalog/search smoke convention.
- **Browser** — add→persist→quantity→remove verified in a real browser (preview MCP): live badge, drawer, `/cart`, httpOnly cookie, analytics firing, light/dark, mobile/desktop, no console/hydration errors.

Total suite: **322 tests** (+55), 0 skipped.

## Known limitations (all tracked)

- **No stock reservation** — validates available stock, doesn't hold it; oversell possible under concurrency until checkout (TD-018, R-006, M2-B2).
- **Coupons UI-only** — intent captured (`coupon_attempted`); redemption + discount wiring in M5 (engine already exists).
- **No guest-cart GC** — abandoned carts persist; age-based sweep planned (TD-017, R-017).
- **No rate limiting** on cart writes yet (TD-019, M6).
- **JS-required** — the optimistic cart isn't server-rendered (R-018, accepted for this surface).
- **Checkout is a placeholder** — `checkout_started` fires and the CTA signals "coming soon"; the flow ships in M2-B2.
