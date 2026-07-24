/**
 * Checkout API contract — wire shapes shared by the route handler, the client
 * flow, and the confirmation page. Pure types + envelope helpers; no Prisma, no
 * Next, no React. Envelope matches the app convention.
 */

import type { CartLine, CartTotals } from "@/domain/cart";
import type { OrderStatus } from "@/domain/order";
import type { PaymentMethodId } from "@/domain/payment";

import type { ShippingAddress } from "../domain/address";
import type { ShippingZone } from "../domain/shipping";

/**
 * The immutable order as rendered on the confirmation page (and returned by the
 * checkout endpoint). Lines/totals are the snapshotted values, mapped to the
 * same domain contracts the cart uses so `OrderSummary` renders it directly.
 */
export interface OrderConfirmation {
  orderNumber: string;
  status: OrderStatus;
  placedAt: string; // ISO
  lines: CartLine[];
  totals: CartTotals;
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethodId;
  paymentLabel: string;
  shippingZone: ShippingZone;
  etaLabel: string;
}

/** POST /api/checkout body. Only address + method + idempotency cross the wire. */
export interface CheckoutRequestBody {
  address: ShippingAddress;
  paymentMethod: PaymentMethodId;
  /** Client-generated key; repeated submits with the same key return the same order. */
  idempotencyKey: string;
}

/**
 * Result of a checkout. COD settles immediately (`confirmed` → confirmation
 * page); a gateway method (Khalti) returns a `redirect` to the payment page.
 */
export type CheckoutOutcome =
  | { kind: "confirmed"; order: OrderConfirmation }
  | { kind: "redirect"; redirectUrl: string; orderNumber: string };

export interface ApiOk<T> {
  ok: true;
  data: T;
}
export interface ApiErr {
  ok: false;
  error: { code: string; message: string };
}
export type ApiResponse<T> = ApiOk<T> | ApiErr;

export function ok<T>(data: T): ApiOk<T> {
  return { ok: true, data };
}
export function err(code: string, message: string): ApiErr {
  return { ok: false, error: { code, message } };
}
