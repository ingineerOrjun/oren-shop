/**
 * Payment provider registry — resolve a {@link PaymentProvider} by method id.
 * The single place methods are wired; the checkout service looks methods up here
 * and never branches on method id itself.
 */

import type { PaymentMethodId } from "@/domain/payment";

import { PaymentUnavailableError } from "../lib/errors";
import { codProvider } from "./cod";
import { khaltiProvider } from "./khalti";
import type { PaymentProvider } from "./provider";

const PROVIDERS: Partial<Record<PaymentMethodId, PaymentProvider>> = {
  cod: codProvider,
  khalti: khaltiProvider,
  // esewa: added when the gateway is implemented
};

/** Resolve a provider, throwing {@link PaymentUnavailableError} for unknown methods. */
export function resolvePaymentProvider(method: PaymentMethodId): PaymentProvider {
  const provider = PROVIDERS[method];
  if (!provider) {
    throw new PaymentUnavailableError(`Payment method "${method}" is not available.`);
  }
  return provider;
}
