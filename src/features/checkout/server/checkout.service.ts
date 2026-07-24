/**
 * Checkout service — server-side orchestration behind the API route.
 *
 * Resolves the payment provider (fails fast for unusable methods), loads the
 * current session's cart (via the cart feature — no duplicated token logic),
 * quotes shipping, creates the order transactionally (repository), and grants
 * the guest access to view it. Route handlers stay thin. Server-only.
 */

import { getSessionCart } from "@/features/cart";
import { queueOrderEmail } from "@/features/email";
import { canAccessOrder, grantOrderAccess } from "@/features/orders/server/access";
import { buildOrderEmailData } from "@/features/orders/server/email-data";
import { initiatePayment, releaseExpiredReservations } from "@/features/payment";

import { quoteShipping } from "../domain/shipping";
import { CheckoutError } from "../lib/errors";
import type { CheckoutOutcome, CheckoutRequestBody, OrderConfirmation } from "../lib/api-contract";
import { resolvePaymentProvider } from "../payment/registry";

import { checkoutRepository } from "./checkout.repository";

/**
 * Place an order from the current cart. Server-authoritative: prices, shipping,
 * and totals are computed here/in the repository. COD sells stock + confirms
 * immediately; a gateway method reserves stock and returns a redirect to the
 * payment page (stock is committed/released when the payment is verified).
 */
export async function placeOrder(body: CheckoutRequestBody): Promise<CheckoutOutcome> {
  const provider = resolvePaymentProvider(body.paymentMethod);
  provider.assertUsable(); // throws PaymentUnavailableError (→ 422) for unwired methods

  // Free any stale gateway reservations before we (maybe) reserve more.
  await releaseExpiredReservations().catch(() => {});

  const cart = await getSessionCart();
  if (!cart || cart.lines.length === 0) {
    throw new CheckoutError("EMPTY_CART", "Your cart is empty.");
  }

  const shipping = quoteShipping(body.address.district);

  const result = await checkoutRepository.createOrder({
    cartId: cart.id,
    address: body.address,
    shipping,
    payment: {
      methodId: provider.id,
      prismaMethod: provider.prismaMethod,
      initialStatus: provider.initialStatus,
      settlement: provider.settlement,
    },
    idempotencyKey: body.idempotencyKey,
  });

  await grantOrderAccess(result.confirmation.orderNumber);
  const orderNumber = result.confirmation.orderNumber;

  // ── Gateway (Khalti): reserved stock, needs online payment ──────────────────
  if (provider.settlement === "gateway") {
    // A replay already created the order + reservation — send them to the order
    // page to complete/retry payment rather than starting a second session.
    if (result.replayed || !result.orderId || result.amountInPaisa == null) {
      return { kind: "redirect", redirectUrl: `/account/orders/${orderNumber}`, orderNumber };
    }
    const c = result.confirmation;
    const { paymentUrl } = await initiatePayment({
      orderId: result.orderId,
      orderNumber,
      amountPaisa: result.amountInPaisa,
      customer: { name: c.shippingAddress.fullName, email: c.shippingAddress.email, phone: c.shippingAddress.phone },
    });
    return { kind: "redirect", redirectUrl: paymentUrl, orderNumber };
  }

  // ── COD: sold + placed → order-received email (fresh orders only) ───────────
  if (!result.replayed && result.orderId) {
    const c = result.confirmation;
    queueOrderEmail(
      "ORDER_RECEIVED",
      buildOrderEmailData({
        orderId: result.orderId,
        orderNumber,
        address: c.shippingAddress,
        lines: c.lines.map((l) => ({ title: l.title, variantLabel: l.variantLabel, quantity: l.quantity, unitPricePaisa: l.unitPricePaisa })),
        totals: c.totals,
        etaLabel: c.etaLabel,
        paymentLabel: c.paymentLabel,
      }),
    );
  }

  return { kind: "confirmed", order: result.confirmation };
}

/**
 * Load an order's confirmation for viewing, enforcing guest access (the browser
 * must have created it). Returns null when not found or not authorized.
 */
export async function getConfirmationForView(orderNumber: string): Promise<OrderConfirmation | null> {
  if (!(await canAccessOrder(orderNumber))) return null;
  return checkoutRepository.getOrderConfirmation(orderNumber);
}
