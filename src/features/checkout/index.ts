/**
 * Checkout feature — public API.
 *
 * Server consumers (route handlers, the confirmation page) import domain,
 * services, and contract types from here. Client pieces (`CheckoutFlow`,
 * `AddressForm`, …) live under `./components` and are imported directly by
 * pages — keeping server-only code (Prisma, next/headers) out of the client
 * bundle, mirroring catalog/cart.
 */

// Domain (pure)
export { type ShippingAddress, formatShippingAddress, isValidNepaliPhone, normalizeNepaliPhone } from "./domain/address";
export { NEPAL_PROVINCES, isNepalProvince, type NepalProvince } from "./domain/nepal";
export {
  quoteShipping,
  shippingProvider,
  flatRateNepalProvider,
  SHIPPING_RATES,
  type ShippingProvider,
  type ShippingQuote,
  type ShippingZone,
} from "./domain/shipping";
export { formatOrderNumber } from "./domain/order-number";

// Payment abstraction
export { resolvePaymentProvider } from "./payment/registry";
export type { PaymentProvider, PaymentSettlement } from "./payment/provider";

// Server orchestration + repository
export { placeOrder, getConfirmationForView } from "./server/checkout.service";
export { checkoutRepository } from "./server/checkout.repository";

// Wire contract + errors
export {
  type ApiResponse,
  type CheckoutRequestBody,
  type OrderConfirmation,
  err,
  ok,
} from "./lib/api-contract";
export { CheckoutError, PaymentUnavailableError, isCheckoutError, type CheckoutErrorCode } from "./lib/errors";

// Validation
export { checkoutRequestSchema, shippingAddressSchema, type CheckoutRequestInput } from "./validation/schemas";
