import "dotenv/config";

import { cartRepository } from "../src/features/cart";
import { checkoutRepository, type ShippingAddress } from "../src/features/checkout";
import { setEmailQueue } from "../src/features/email";
import { completeMockPayment, initiatePayment, releaseExpiredReservations, verifyPayment } from "../src/features/payment";
import { quoteShipping } from "../src/features/checkout";
import { db } from "../src/server/db";

/**
 * Khalti payment smoke — the reserve→commit/release lifecycle against the dev DB,
 * via the mock gateway: (1) checkout RESERVES (no oversell), (2) pay → COMMIT +
 * confirm + email, (3) duplicate callback is idempotent (no double-commit/email),
 * (4) cancel → RELEASE + cancel + email, (5) 15-min expiry sweep → RELEASE, (6)
 * amount tamper → FAILED (no commit). Restores stock + cleans up. Run:
 * `pnpm tsx scripts/payment-smoke.ts`.
 */

const ADDRESS: ShippingAddress = {
  fullName: "Pay Tester",
  email: "pay-smoke@example.test",
  phone: "9812345678",
  province: "Bagmati",
  district: "Kathmandu",
  municipality: "Kathmandu",
  ward: "10",
  street: "Baneshwor",
};
const KHALTI = { methodId: "khalti", prismaMethod: "KHALTI", initialStatus: "PENDING", settlement: "gateway" } as const;
const shipping = quoteShipping(ADDRESS.district);

const pending: Promise<unknown>[] = [];
setEmailQueue({ enqueue: (job) => void pending.push(Promise.resolve().then(job)) });
const drain = () => Promise.all(pending.splice(0));

async function stockOf(id: string) {
  const v = (await db.productVariant.findUnique({ where: { id }, select: { stockOnHand: true, stockReserved: true } }))!;
  return { onHand: v.stockOnHand, reserved: v.stockReserved };
}

async function createKhaltiOrder(variantId: string, cartIds: string[], stamp: string) {
  const cart = await cartRepository.createGuestCart(`pay-smoke-${stamp}`);
  cartIds.push(cart.id);
  await cartRepository.addItem(cart.id, variantId, 2);
  const r = await checkoutRepository.createOrder({
    cartId: cart.id,
    address: ADDRESS,
    shipping,
    payment: KHALTI,
    idempotencyKey: `pay-smoke-key-${stamp}`,
  });
  const { pidx } = await initiatePayment({ orderId: r.orderId!, orderNumber: r.confirmation.orderNumber, amountPaisa: r.amountInPaisa!, customer: { email: ADDRESS.email } });
  return { orderNumber: r.confirmation.orderNumber, orderId: r.orderId!, pidx };
}

async function main() {
  const variant = await db.productVariant.findFirst({
    where: { deletedAt: null, stockOnHand: { gte: 8 }, product: { status: "ACTIVE", deletedAt: null } },
    select: { id: true, stockOnHand: true, stockReserved: true },
  });
  if (!variant) throw new Error("no variant with enough stock");
  const orig = { onHand: variant.stockOnHand, reserved: variant.stockReserved };
  const cartIds: string[] = [];
  const orderNumbers: string[] = [];

  try {
    // ── 1. Reserve on checkout ────────────────────────────────────────────────
    const A = await createKhaltiOrder(variant.id, cartIds, `${Date.now()}A`);
    orderNumbers.push(A.orderNumber);
    const s1 = await stockOf(variant.id);
    const payA = await db.payment.findFirst({ where: { orderId: A.orderId }, select: { status: true, providerRef: true, reservationExpiresAt: true } });
    console.log(`reserve: onHand ${orig.onHand}→${s1.onHand} (unchanged) reserved ${orig.reserved}→${s1.reserved} (+2); payment=${payA?.status} pidxSet=${payA?.providerRef === A.pidx} expiry=${payA?.reservationExpiresAt != null}`);
    if (s1.onHand !== orig.onHand || s1.reserved !== orig.reserved + 2 || payA?.providerRef !== A.pidx) throw new Error("reserve failed");

    // ── 2. Pay success → commit ───────────────────────────────────────────────
    completeMockPayment(A.pidx, "success");
    const r2 = await verifyPayment(A.pidx);
    await drain();
    const s2 = await stockOf(variant.id);
    const orderA = await db.order.findUnique({ where: { orderNumber: A.orderNumber }, select: { status: true, id: true } });
    const commitMoves = await db.inventoryMovement.count({ where: { reference: A.orderId, reason: "COMMIT" } });
    const paidA = await db.payment.findFirst({ where: { orderId: A.orderId }, select: { status: true, transactionId: true } });
    const emailOk = await db.orderEmail.count({ where: { orderId: A.orderId, type: "PAYMENT_SUCCESSFUL" } });
    console.log(`commit: outcome=${r2.outcome} onHand→${s2.onHand} (−2) reserved→${s2.reserved} (back); order=${orderA?.status} payment=${paidA?.status} txn=${paidA?.transactionId ? "set" : "none"} COMMIT=${commitMoves} email=${emailOk}`);
    if (r2.outcome !== "success" || s2.onHand !== orig.onHand - 2 || s2.reserved !== orig.reserved || orderA?.status !== "CONFIRMED" || paidA?.status !== "PAID" || commitMoves !== 1 || emailOk !== 1) throw new Error("commit failed");

    // ── 3. Duplicate callback → idempotent ────────────────────────────────────
    const r3 = await verifyPayment(A.pidx);
    await drain();
    const s3 = await stockOf(variant.id);
    const commitAfter = await db.inventoryMovement.count({ where: { reference: A.orderId, reason: "COMMIT" } });
    const emailAfter = await db.orderEmail.count({ where: { orderId: A.orderId, type: "PAYMENT_SUCCESSFUL" } });
    console.log(`duplicate: outcome=${r3.outcome} changed=${r3.changed} onHand=${s3.onHand} (same) COMMIT=${commitAfter} email=${emailAfter} (both 1)`);
    if (r3.changed || s3.onHand !== orig.onHand - 2 || commitAfter !== 1 || emailAfter !== 1) throw new Error("idempotency failed");

    // ── 4. Cancel/fail → release ──────────────────────────────────────────────
    const B = await createKhaltiOrder(variant.id, cartIds, `${Date.now()}B`);
    orderNumbers.push(B.orderNumber);
    completeMockPayment(B.pidx, "cancel");
    const r4 = await verifyPayment(B.pidx);
    await drain();
    const s4 = await stockOf(variant.id);
    const orderB = await db.order.findUnique({ where: { orderNumber: B.orderNumber }, select: { status: true } });
    const releaseB = await db.inventoryMovement.count({ where: { reference: B.orderId, reason: "RELEASE" } });
    const failEmail = await db.orderEmail.count({ where: { orderId: B.orderId, type: "PAYMENT_FAILED" } });
    console.log(`fail: outcome=${r4.outcome} reserved→${s4.reserved} (released); order=${orderB?.status} RELEASE=${releaseB} email=${failEmail}`);
    if (r4.outcome !== "failed" || s4.reserved !== orig.reserved || orderB?.status !== "CANCELLED" || releaseB !== 1 || failEmail !== 1) throw new Error("release failed");

    // ── 5. Reservation expiry sweep → release ────────────────────────────────
    const C = await createKhaltiOrder(variant.id, cartIds, `${Date.now()}C`);
    orderNumbers.push(C.orderNumber);
    await db.payment.updateMany({ where: { orderId: C.orderId }, data: { reservationExpiresAt: new Date(Date.now() - 60_000) } });
    const swept = await releaseExpiredReservations();
    await drain();
    const orderC = await db.order.findUnique({ where: { orderNumber: C.orderNumber }, select: { status: true } });
    const expiredEmail = await db.orderEmail.count({ where: { orderId: C.orderId, type: "PAYMENT_EXPIRED" } });
    const releaseC = await db.inventoryMovement.count({ where: { reference: C.orderId, reason: "RELEASE" } });
    console.log(`expiry: swept=${swept.processed} order=${orderC?.status} RELEASE=${releaseC} email=${expiredEmail}`);
    if (orderC?.status !== "CANCELLED" || releaseC !== 1 || expiredEmail !== 1) throw new Error("expiry failed");

    // ── 6. Amount tamper → failed (no commit) ─────────────────────────────────
    const D = await createKhaltiOrder(variant.id, cartIds, `${Date.now()}D`);
    orderNumbers.push(D.orderNumber);
    await db.payment.updateMany({ where: { orderId: D.orderId }, data: { amountInPaisa: 1 } }); // gateway will report the real amount
    completeMockPayment(D.pidx, "success");
    const r6 = await verifyPayment(D.pidx);
    await drain();
    const orderD = await db.order.findUnique({ where: { orderNumber: D.orderNumber }, select: { status: true } });
    const commitD = await db.inventoryMovement.count({ where: { reference: D.orderId, reason: "COMMIT" } });
    console.log(`tamper: outcome=${r6.outcome} reason=${r6.reason} order=${orderD?.status} COMMIT=${commitD} (0 expected)`);
    if (r6.outcome !== "failed" || r6.reason !== "amount_mismatch" || orderD?.status !== "CANCELLED" || commitD !== 0) throw new Error("amount check failed");

    console.log("PAYMENT_SMOKE_PASSED");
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
    await db.productVariant.update({ where: { id: variant.id }, data: { stockOnHand: orig.onHand, stockReserved: orig.reserved } });
  }
}

main()
  .catch((e) => {
    console.error("PAYMENT_SMOKE_FAILED:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
