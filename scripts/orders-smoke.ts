import "dotenv/config";

import { cartRepository } from "../src/features/cart";
import { checkoutRepository, quoteShipping, type ShippingAddress } from "../src/features/checkout";
import { sendOrderEmail } from "../src/features/email";
import { isOrderError } from "../src/features/orders";
import { orderRepository } from "../src/features/orders/server/order.repository";
import { buildOrderEmailData } from "../src/features/orders/server/email-data";
import { db } from "../src/server/db";

/**
 * Orders smoke — the order lifecycle end-to-end against the dev DB:
 * (1) create order, (2) valid transitions + audit + timeline, (3) invalid
 * transition rejected, (4) email dedup (no duplicate), (5) cancel restores
 * stock via the ledger. Cleans up every row + restores stock. Run:
 * `pnpm tsx scripts/orders-smoke.ts`.
 */

const ADDRESS: ShippingAddress = {
  fullName: "Order Tester",
  email: "order-smoke@example.test",
  phone: "9812345678",
  province: "Bagmati",
  district: "Kathmandu",
  municipality: "Kathmandu",
  ward: "10",
  street: "Baneshwor",
};
const COD = { methodId: "cod", prismaMethod: "COD", initialStatus: "PENDING" } as const;
const shipping = quoteShipping(ADDRESS.district);

async function createOrder(variantId: string, cartIds: string[], stamp: string) {
  const cart = await cartRepository.createGuestCart(`ord-smoke-${stamp}`);
  cartIds.push(cart.id);
  await cartRepository.addItem(cart.id, variantId, 2);
  const r = await checkoutRepository.createOrder({
    cartId: cart.id,
    address: ADDRESS,
    shipping,
    payment: COD,
    idempotencyKey: `ord-smoke-key-${stamp}`,
  });
  return r.confirmation.orderNumber;
}

async function main() {
  const variant = await db.productVariant.findFirst({
    where: { deletedAt: null, stockOnHand: { gte: 6 }, product: { status: "ACTIVE", deletedAt: null } },
    select: { id: true, stockOnHand: true },
  });
  if (!variant) throw new Error("no variant with enough stock");
  const originalStock = variant.stockOnHand;
  const cartIds: string[] = [];
  const orderNumbers: string[] = [];

  try {
    // ── 1. Create + lifecycle ────────────────────────────────────────────────
    const on1 = await createOrder(variant.id, cartIds, `${Date.now()}a`);
    orderNumbers.push(on1);
    const detail0 = await orderRepository.getOrderDetail(on1);
    console.log(`created ${on1}: status=${detail0?.status} timelineSteps=${detail0?.timeline.length}`);

    const flow = ["confirmed", "processing", "packed", "shipped", "out_for_delivery", "delivered"] as const;
    for (const to of flow) {
      const r = await orderRepository.updateStatus(on1, to);
      if (r.detail.status !== to) throw new Error(`transition to ${to} failed`);
    }
    const detail1 = await orderRepository.getOrderDetail(on1);
    const withStamps = detail1?.timeline.filter((s) => s.timestamp).length ?? 0;
    const audits = await db.auditLog.count({ where: { entityType: "Order", action: "order.status_changed", entityId: (await db.order.findUnique({ where: { orderNumber: on1 }, select: { id: true } }))!.id } });
    console.log(`lifecycle → ${detail1?.status}; timeline stamps=${withStamps}; audit entries=${audits} (expect 6)`);
    if (detail1?.status !== "delivered" || audits !== 6) throw new Error("lifecycle/audit mismatch");

    // ── 2. Invalid transition ────────────────────────────────────────────────
    let threw = "";
    try {
      await orderRepository.updateStatus(on1, "pending");
    } catch (e) {
      threw = isOrderError(e) ? e.code : "UNEXPECTED";
    }
    console.log(`invalid transition delivered→pending: threw=${threw}`);
    if (threw !== "INVALID_TRANSITION") throw new Error("invalid transition not blocked");

    // ── 3. Email dedup ───────────────────────────────────────────────────────
    const orderId = (await db.order.findUnique({ where: { orderNumber: on1 }, select: { id: true } }))!.id;
    const emailData = buildOrderEmailData({
      orderId,
      orderNumber: on1,
      address: ADDRESS,
      lines: detail1!.lines.map((l) => ({ title: l.title, variantLabel: l.variantLabel, quantity: l.quantity, unitPricePaisa: l.unitPricePaisa })),
      totals: detail1!.totals,
      etaLabel: detail1!.etaLabel,
      paymentLabel: detail1!.paymentLabel,
    });
    const first = await sendOrderEmail("ORDER_DELIVERED", emailData);
    const second = await sendOrderEmail("ORDER_DELIVERED", emailData);
    const emailCount = await db.orderEmail.count({ where: { orderId, type: "ORDER_DELIVERED" } });
    console.log(`email dedup: first.sent=${first.sent} second.skipped=${second.skipped} rows=${emailCount} (expect 1)`);
    if (!first.sent || !second.skipped || emailCount !== 1) throw new Error("email dedup failed");

    // ── 4. Cancel restores stock ─────────────────────────────────────────────
    const stockAfterOrders = (await db.productVariant.findUnique({ where: { id: variant.id }, select: { stockOnHand: true } }))!.stockOnHand;
    const on2 = await createOrder(variant.id, cartIds, `${Date.now()}b`);
    orderNumbers.push(on2);
    const stockAfterSecond = (await db.productVariant.findUnique({ where: { id: variant.id }, select: { stockOnHand: true } }))!.stockOnHand;
    await orderRepository.updateStatus(on2, "cancelled");
    const stockAfterCancel = (await db.productVariant.findUnique({ where: { id: variant.id }, select: { stockOnHand: true } }))!.stockOnHand;
    const order2Id = (await db.order.findUnique({ where: { orderNumber: on2 }, select: { id: true } }))!.id;
    const releaseMoves = await db.inventoryMovement.count({ where: { reference: order2Id, reason: "RELEASE" } });
    console.log(`cancel: stock ${stockAfterSecond} → ${stockAfterCancel} (restored to ${stockAfterOrders}); RELEASE moves=${releaseMoves}`);
    if (stockAfterCancel !== stockAfterOrders || releaseMoves !== 1) throw new Error("cancel did not restore stock");

    console.log("ORDERS_SMOKE_PASSED");
  } finally {
    for (const on of orderNumbers) {
      const o = await db.order.findUnique({ where: { orderNumber: on }, select: { id: true } });
      if (o) {
        await db.inventoryMovement.deleteMany({ where: { reference: o.id } });
        await db.auditLog.deleteMany({ where: { entityType: "Order", entityId: o.id } });
        await db.order.delete({ where: { id: o.id } });
      }
    }
    await db.cartItem.deleteMany({ where: { cartId: { in: cartIds } } });
    await db.cart.deleteMany({ where: { id: { in: cartIds } } });
    await db.productVariant.update({ where: { id: variant.id }, data: { stockOnHand: originalStock } });
  }
}

main()
  .catch((e) => {
    console.error("ORDERS_SMOKE_FAILED:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
