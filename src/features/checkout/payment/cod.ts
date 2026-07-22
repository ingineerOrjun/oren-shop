/**
 * Cash on Delivery — Nepal's first-class launch payment method.
 *
 * Settles at delivery: the order is placed immediately and the payment row
 * starts PENDING (marked PAID by ops when the courier collects cash). Always
 * usable — no external gateway.
 */

import type { PaymentProvider } from "./provider";

export const codProvider: PaymentProvider = {
  id: "cod",
  prismaMethod: "COD",
  settlement: "on_delivery",
  initialStatus: "PENDING",
  assertUsable() {
    // COD is always available.
  },
};
