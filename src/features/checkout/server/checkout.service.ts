/**
 * Checkout service — server-side orchestration behind the API route.
 *
 * Resolves the payment provider (fails fast for unusable methods), loads the
 * current session's cart (via the cart feature — no duplicated token logic),
 * quotes shipping, creates the order transactionally (repository), and grants
 * the guest access to view it. Route handlers stay thin. Server-only.
 */

import { getSessionCart } from "@/features/cart";

import { quoteShipping } from "../domain/shipping";
import { CheckoutError } from "../lib/errors";
import type { CheckoutRequestBody, OrderConfirmation } from "../lib/api-contract";
import { resolvePaymentProvider } from "../payment/registry";
import { checkoutRepository, type CreateOrderResult } from "./checkout.repository";
import { canAccessOrder, grantOrderAccess } from "./session";

/**
 * Place an order from the current cart. Server-authoritative: prices, shipping,
 * and totals are all computed here/in the repository — the request only carries
 * the address, the method, and an idempotency key.
 */
export async function placeOrder(body: CheckoutRequestBody): Promise<CreateOrderResult> {
  // Resolve + validate the payment method BEFORE touching stock/orders.
  const provider = resolvePaymentProvider(body.paymentMethod);
  provider.assertUsable(); // throws PaymentUnavailableError (→ 422) for gateway stubs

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
    },
    idempotencyKey: body.idempotencyKey,
  });

  await grantOrderAccess(result.confirmation.orderNumber);
  return result;
}

/**
 * Load an order's confirmation for viewing, enforcing guest access (the browser
 * must have created it). Returns null when not found or not authorized.
 */
export async function getConfirmationForView(orderNumber: string): Promise<OrderConfirmation | null> {
  if (!(await canAccessOrder(orderNumber))) return null;
  return checkoutRepository.getOrderConfirmation(orderNumber);
}
