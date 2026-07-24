/**
 * Khalti — the online payment gateway (M2-B4, live).
 *
 * A `gateway` method: checkout reserves stock and returns a redirect to Khalti;
 * the payment feature (initiate → verify) commits stock + confirms the order on
 * success, or releases stock + cancels on failure/expiry. `assertUsable` no
 * longer throws — Khalti is a first-class launch method alongside COD.
 */

import type { PaymentProvider } from "./provider";

export const khaltiProvider: PaymentProvider = {
  id: "khalti",
  prismaMethod: "KHALTI",
  settlement: "gateway",
  initialStatus: "PENDING",
  assertUsable() {
    // Available. Without a KHALTI_SECRET_KEY the payment feature uses a local
    // sandbox gateway, so checkout still completes end-to-end in development.
  },
};
