import "dotenv/config";

import { cartRepository } from "../src/features/cart";
import type { ShippingAddress } from "../src/features/checkout";
import { quoteShipping } from "../src/features/checkout";
import { checkoutRepository } from "../src/features/checkout/server/checkout.repository";
import { isCheckoutError } from "../src/features/checkout/lib/errors";
import { db } from "../src/server/db";

/**
 * Checkout smoke — exercises the order transaction end-to-end against the dev DB:
 * (1) happy path (order + items + payment + ledger + stock decrement + cart clear),
 * (2) idempotent replay (same key → same order, no double-decrement),
 * (3) oversell guard (insufficient stock → rollback, no order, stock intact).
 * Restores stock and deletes every row it creates. Run: `pnpm tsx scripts/checkout-smoke.ts`.
 */

const ADDRESS: ShippingAddress = {
  fullName: "Smoke Tester",
  email: "smoke@example.test",
  phone: "9812345678",
  province: "Bagmati",
  district: "Kathmandu",
  municipality: "Kathmandu",
  ward: "10",
  street: "Baneshwor",
  landmark: "Near City Hall",
};

const COD = { methodId: "cod", prismaMethod: "COD", initialStatus: "PENDING", settlement: "on_delivery" } as const;
const shipping = quoteShipping(ADDRESS.district);

async function main() {
  const variant = await db.productVariant.findFirst({
    where: { deletedAt: null, stockOnHand: { gte: 4 }, product: { status: "ACTIVE", deletedAt: null } },
    select: { id: true, stockOnHand: true },
  });
  if (!variant) throw new Error("no variant with enough stock to test");
  const originalStock = variant.stockOnHand;
  const stamp = Date.now();
  const createdCartIds: string[] = [];
  const createdOrderNumbers: string[] = [];

  try {
    // ── 1. Happy path ────────────────────────────────────────────────────────
    const cart1 = await cartRepository.createGuestCart(`co-smoke-${stamp}`);
    createdCartIds.push(cart1.id);
    await cartRepository.addItem(cart1.id, variant.id, 2);

    const key1 = `co-smoke-key-${stamp}`;
    const r1 = await checkoutRepository.createOrder({
      cartId: cart1.id,
      address: ADDRESS,
      shipping,
      payment: COD,
      idempotencyKey: key1,
    });
    createdOrderNumbers.push(r1.confirmation.orderNumber);
    console.log(`order created: ${r1.confirmation.orderNumber} total=${r1.confirmation.totals.totalPaisa} replayed=${r1.replayed}`);

    const order = await db.order.findUnique({
      where: { orderNumber: r1.confirmation.orderNumber },
      select: { id: true, grandTotalInPaisa: true, shippingInPaisa: true, _count: { select: { items: true, payments: true } } },
    });
    const movements = await db.inventoryMovement.count({ where: { reference: order!.id, reason: "SALE" } });
    const stockAfter = (await db.productVariant.findUnique({ where: { id: variant.id }, select: { stockOnHand: true } }))!.stockOnHand;
    const cartItemsAfter = await db.cartItem.count({ where: { cartId: cart1.id } });
    console.log(`  items=${order!._count.items} payments=${order!._count.payments} movements=${movements} shipping=${order!.shippingInPaisa}`);
    console.log(`  stock ${originalStock} → ${stockAfter} (−2 expected); cart cleared=${cartItemsAfter === 0}`);
    if (stockAfter !== originalStock - 2) throw new Error("stock not decremented by 2");
    if (cartItemsAfter !== 0) throw new Error("cart not cleared");
    if (order!._count.items !== 1 || order!._count.payments !== 1 || movements !== 1) throw new Error("missing rows");

    // ── 2. Idempotent replay (same key) ──────────────────────────────────────
    const r2 = await checkoutRepository.createOrder({
      cartId: cart1.id,
      address: ADDRESS,
      shipping,
      payment: COD,
      idempotencyKey: key1,
    });
    const totalOrdersForKey = await db.payment.count({ where: { idempotencyKey: key1 } });
    const stockAfterReplay = (await db.productVariant.findUnique({ where: { id: variant.id }, select: { stockOnHand: true } }))!.stockOnHand;
    console.log(`replay: sameOrder=${r2.confirmation.orderNumber === r1.confirmation.orderNumber} replayed=${r2.replayed} payments-with-key=${totalOrdersForKey} stock=${stockAfterReplay}`);
    if (r2.confirmation.orderNumber !== r1.confirmation.orderNumber || totalOrdersForKey !== 1) throw new Error("idempotency failed");
    if (stockAfterReplay !== originalStock - 2) throw new Error("replay double-decremented stock");

    // ── 3. Oversell guard (rollback) ─────────────────────────────────────────
    const cart2 = await cartRepository.createGuestCart(`co-smoke2-${stamp}`);
    createdCartIds.push(cart2.id);
    await cartRepository.addItem(cart2.id, variant.id, 2);
    // Simulate a concurrent purchase draining stock below the cart quantity.
    await db.productVariant.update({ where: { id: variant.id }, data: { stockOnHand: 1 } });

    const key3 = `co-smoke-key3-${stamp}`;
    let threw = "";
    try {
      const r3 = await checkoutRepository.createOrder({ cartId: cart2.id, address: ADDRESS, shipping, payment: COD, idempotencyKey: key3 });
      createdOrderNumbers.push(r3.confirmation.orderNumber);
    } catch (e) {
      threw = isCheckoutError(e) ? e.code : "UNEXPECTED";
    }
    const ordersForKey3 = await db.payment.count({ where: { idempotencyKey: key3 } });
    const stockAfterOversell = (await db.productVariant.findUnique({ where: { id: variant.id }, select: { stockOnHand: true } }))!.stockOnHand;
    console.log(`oversell: threw=${threw} ordersCreated=${ordersForKey3} stock=${stockAfterOversell} (rolled back → still 1)`);
    if (threw !== "OUT_OF_STOCK" || ordersForKey3 !== 0 || stockAfterOversell !== 1) throw new Error("oversell guard failed");

    console.log("CHECKOUT_SMOKE_PASSED");
  } finally {
    // Cleanup: delete orders (cascades items + payments), movements, carts; restore stock.
    for (const orderNumber of createdOrderNumbers) {
      const o = await db.order.findUnique({ where: { orderNumber }, select: { id: true } });
      if (o) {
        await db.inventoryMovement.deleteMany({ where: { reference: o.id } });
        await db.order.delete({ where: { id: o.id } });
      }
    }
    await db.cartItem.deleteMany({ where: { cartId: { in: createdCartIds } } });
    await db.cart.deleteMany({ where: { id: { in: createdCartIds } } });
    await db.productVariant.update({ where: { id: variant.id }, data: { stockOnHand: originalStock } });
  }
}

main()
  .catch((e) => {
    console.error("CHECKOUT_SMOKE_FAILED:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
