import "dotenv/config";

import { cartRepository } from "../src/features/cart";
import { checkoutRepository, quoteShipping, type ShippingAddress } from "../src/features/checkout";
import { sendOrderEmail, setEmailQueue } from "../src/features/email";
import { isOrderError, transitionOrderStatus } from "../src/features/orders";
import { orderRepository } from "../src/features/orders/server/order.repository";
import { buildOrderEmailData } from "../src/features/orders/server/email-data";
import { db } from "../src/server/db";

/**
 * Orders smoke — the full post-purchase flow end-to-end against the dev DB:
 * (1) create order, (2) every legal transition via the service (each fires its
 * email), (3) all 7 transactional emails recorded once (dedup), (4) illegal
 * transition rejected, (5) audit trail, (6) cancel restores stock via the ledger.
 * A synchronous email queue makes the fire-and-forget sends awaitable. Cleans up
 * every row + restores stock. Run: `pnpm tsx scripts/orders-smoke.ts`.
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
const COD = { methodId: "cod", prismaMethod: "COD", initialStatus: "PENDING", settlement: "on_delivery" } as const;
const shipping = quoteShipping(ADDRESS.district);

// Synchronous email queue: collect the fire-and-forget jobs so we can await them.
const pendingEmails: Promise<unknown>[] = [];
setEmailQueue({ enqueue: (job) => void pendingEmails.push(Promise.resolve().then(job)) });
const drainEmails = () => Promise.all(pendingEmails.splice(0));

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
  return { orderNumber: r.confirmation.orderNumber, orderId: r.orderId! };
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
    // ── 1. Create + received email ───────────────────────────────────────────
    const { orderNumber: on1, orderId: id1 } = await createOrder(variant.id, cartIds, `${Date.now()}a`);
    orderNumbers.push(on1);
    const detail0 = await orderRepository.getOrderDetail(on1);
    const emailData = buildOrderEmailData({
      orderId: id1,
      orderNumber: on1,
      address: ADDRESS,
      lines: detail0!.lines.map((l) => ({ title: l.title, variantLabel: l.variantLabel, quantity: l.quantity, unitPricePaisa: l.unitPricePaisa })),
      totals: detail0!.totals,
      etaLabel: detail0!.etaLabel,
      paymentLabel: detail0!.paymentLabel,
    });
    await sendOrderEmail("ORDER_RECEIVED", emailData); // checkout does this; simulate here
    console.log(`created ${on1}: status=${detail0?.status} timelineSteps=${detail0?.timeline.length}`);

    // ── 2. Every legal transition via the service → fires its email ───────────
    const flow = ["confirmed", "processing", "packed", "shipped", "out_for_delivery", "delivered"] as const;
    for (const to of flow) {
      const r = await transitionOrderStatus(on1, to);
      await drainEmails();
      if (r.detail.status !== to) throw new Error(`transition to ${to} failed`);
    }

    // ── 3. All 7 email types recorded once + dedup ───────────────────────────
    const emailRows = await db.orderEmail.findMany({ where: { orderId: id1 }, select: { type: true, status: true, recipient: true } });
    const types = emailRows.map((e) => e.type).sort();
    // received + confirmed + packed + shipped + out_for_delivery + delivered (processing sends none)
    const expected = ["ORDER_CONFIRMED", "ORDER_DELIVERED", "ORDER_OUT_FOR_DELIVERY", "ORDER_PACKED", "ORDER_RECEIVED", "ORDER_SHIPPED"];
    console.log(`emails sent: [${types.join(", ")}]`);
    console.log(`  all SENT=${emailRows.every((e) => e.status === "SENT")} recipient=${emailRows[0]?.recipient}`);
    if (JSON.stringify(types) !== JSON.stringify(expected)) throw new Error("email type set mismatch");
    // Dedup: re-send delivered → skipped, still 6 rows.
    const dupe = await sendOrderEmail("ORDER_DELIVERED", emailData);
    const rowsAfter = await db.orderEmail.count({ where: { orderId: id1 } });
    console.log(`dedup: reSend.skipped=${dupe.skipped} rows=${rowsAfter} (expect 6)`);
    if (!dupe.skipped || rowsAfter !== 6) throw new Error("email dedup failed");

    // ── 4. Invalid transition ────────────────────────────────────────────────
    let threw = "";
    try {
      await transitionOrderStatus(on1, "pending");
    } catch (e) {
      threw = isOrderError(e) ? e.code : "UNEXPECTED";
    }
    if (threw !== "INVALID_TRANSITION") throw new Error("invalid transition not blocked");

    // ── 5. Audit trail ───────────────────────────────────────────────────────
    const audits = await db.auditLog.count({ where: { entityType: "Order", action: "order.status_changed", entityId: id1 } });
    const detail1 = await orderRepository.getOrderDetail(on1);
    const stamps = detail1?.timeline.filter((s) => s.timestamp).length ?? 0;
    console.log(`invalid transition blocked=${threw}; audit entries=${audits} (expect 6); timeline stamps=${stamps}`);
    if (audits !== 6) throw new Error("audit count mismatch");

    // ── 6. Cancel restores stock ─────────────────────────────────────────────
    const stockBaseline = (await db.productVariant.findUnique({ where: { id: variant.id }, select: { stockOnHand: true } }))!.stockOnHand;
    const { orderNumber: on2, orderId: id2 } = await createOrder(variant.id, cartIds, `${Date.now()}b`);
    orderNumbers.push(on2);
    const stockAfterSecond = (await db.productVariant.findUnique({ where: { id: variant.id }, select: { stockOnHand: true } }))!.stockOnHand;
    await transitionOrderStatus(on2, "cancelled");
    await drainEmails();
    const stockAfterCancel = (await db.productVariant.findUnique({ where: { id: variant.id }, select: { stockOnHand: true } }))!.stockOnHand;
    const returnMoves = await db.inventoryMovement.count({ where: { reference: id2, reason: "RETURN" } });
    const cancelledEmail = await db.orderEmail.count({ where: { orderId: id2, type: "ORDER_CANCELLED" } });
    console.log(`cancel: stock ${stockAfterSecond} → ${stockAfterCancel} (restored to ${stockBaseline}); RETURN=${returnMoves}; cancelledEmail=${cancelledEmail}`);
    if (stockAfterCancel !== stockBaseline || returnMoves !== 1 || cancelledEmail !== 1) throw new Error("cancel/restore failed");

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
