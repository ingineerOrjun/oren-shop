/**
 * Payment service — orchestration for the gateway payment lifecycle.
 *
 * `initiate` starts a Khalti session and stores its pidx. `verify` looks the
 * payment up (authoritative, never trusts the callback), settles it idempotently
 * via the repository, and — only when this call actually changed the state —
 * queues the matching email (success/failed/expired). `cancelReservation` and
 * `releaseExpired` reuse the same settlement path. Emails are deduped by the
 * email feature, so retries/duplicate callbacks never double-send. Server-only.
 */

import { queueOrderEmail, type OrderEmailType } from "@/features/email";
import { buildOrderEmailData, orderRepository } from "@/features/orders";
import { SITE_URL } from "@/features/seo";

import { khaltiGateway } from "../gateway/registry";
import { PaymentError } from "../lib/errors";
import { paymentRepository, type SettleResult } from "./payment.repository";

const CALLBACK_URL = `${SITE_URL}/api/checkout/khalti/callback`;

export interface InitiateInput {
  orderId: string;
  orderNumber: string;
  amountPaisa: number;
  customer?: { name?: string; email?: string; phone?: string };
}

/** Start a gateway payment session; returns the URL to redirect the customer to. */
export async function initiatePayment(input: InitiateInput): Promise<{ paymentUrl: string; pidx: string }> {
  try {
    const session = await khaltiGateway().initiate({
      amountPaisa: input.amountPaisa,
      purchaseOrderId: input.orderId,
      purchaseOrderName: input.orderNumber,
      returnUrl: CALLBACK_URL,
      websiteUrl: SITE_URL,
      customer: input.customer,
    });
    await paymentRepository.setPidx(input.orderId, session.pidx);
    return session;
  } catch (error) {
    if (error instanceof PaymentError) throw error;
    throw new PaymentError("GATEWAY_ERROR", "Couldn't start the payment. Please try again.");
  }
}

function emailForOutcome(result: SettleResult): OrderEmailType | null {
  if (result.outcome === "success") return "PAYMENT_SUCCESSFUL";
  if (result.outcome === "expired") return "PAYMENT_EXPIRED";
  if (result.outcome === "failed") return "PAYMENT_FAILED";
  return null;
}

/** Queue the payment email for a settled order (non-blocking; deduped). */
async function queuePaymentEmail(result: SettleResult): Promise<void> {
  const type = emailForOutcome(result);
  if (!type || !result.changed || !result.orderNumber || !result.orderId || !result.recipientEmail) return;
  const detail = await orderRepository.getOrderDetail(result.orderNumber);
  if (!detail) return;
  queueOrderEmail(
    type,
    buildOrderEmailData({
      orderId: result.orderId,
      orderNumber: detail.orderNumber,
      address: detail.shippingAddress,
      lines: detail.lines.map((l) => ({ title: l.title, variantLabel: l.variantLabel, quantity: l.quantity, unitPricePaisa: l.unitPricePaisa })),
      totals: detail.totals,
      etaLabel: detail.etaLabel,
      paymentLabel: detail.paymentLabel,
    }),
  );
}

/**
 * Verify + settle a gateway payment by pidx (from the callback or a retry). Looks
 * up the authoritative status, settles idempotently, and emails on a real change.
 */
export async function verifyPayment(pidx: string, treatPendingAsExpired = false): Promise<SettleResult> {
  const lookup = await khaltiGateway().lookup(pidx);
  const result = await paymentRepository.settle(pidx, lookup, treatPendingAsExpired);
  await queuePaymentEmail(result);
  return result;
}

/** Cancel a still-pending gateway reservation (customer/admin), releasing stock. */
export async function cancelReservation(orderNumber: string): Promise<SettleResult> {
  const result = await paymentRepository.cancelReservation(orderNumber);
  await queuePaymentEmail(result);
  return result;
}

/**
 * Retry payment for a still-pending gateway order: start a fresh gateway session
 * (new pidx) against the held reservation. Only valid while the payment is
 * pending (a settled order can't be re-paid).
 */
export async function retryPayment(orderNumber: string): Promise<{ paymentUrl: string }> {
  const payment = await paymentRepository.findPendingByOrder(orderNumber);
  if (!payment) throw new PaymentError("NOT_RETRIABLE", "This order can no longer be paid online.");
  const { paymentUrl } = await initiatePayment({
    orderId: payment.order.id,
    orderNumber,
    amountPaisa: payment.amountInPaisa,
    customer: { email: payment.order.shipToEmail ?? undefined },
  });
  return { paymentUrl };
}

/**
 * Release reservations whose 15-minute hold has elapsed. Re-verifies each with
 * the gateway first (so a late completion is honored, not wrongly expired), then
 * settles. Intended to be called by a scheduler; also called lazily at checkout.
 */
export async function releaseExpiredReservations(): Promise<{ processed: number }> {
  const expired = await paymentRepository.findExpiredReservations();
  let processed = 0;
  for (const { pidx } of expired) {
    if (!pidx) continue;
    const result = await verifyPayment(pidx, true);
    if (result.changed) processed += 1;
  }
  return { processed };
}
