/**
 * Khalti — the launch online gateway (STUB).
 *
 * The provider interface is implemented so checkout is already gateway-shaped,
 * but the gateway itself (initiate → redirect → verify callback) is not wired
 * yet, so `assertUsable` throws: selecting Khalti fails fast and cleanly BEFORE
 * any order is created — never a fake/paid order. When the gateway lands, this
 * becomes usable (settlement `gateway`, reserve-then-confirm on callback) with
 * no change to the checkout service.
 */

import { PaymentUnavailableError } from "../lib/errors";
import type { PaymentProvider } from "./provider";

export const khaltiProvider: PaymentProvider = {
  id: "khalti",
  prismaMethod: "KHALTI",
  settlement: "gateway",
  initialStatus: "PENDING",
  assertUsable() {
    throw new PaymentUnavailableError(
      "Online payment with Khalti is coming soon — please choose Cash on Delivery.",
    );
  },
};
