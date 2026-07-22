/**
 * Payment provider abstraction.
 *
 * A `PaymentProvider` encapsulates everything method-specific about taking
 * payment for an order — its Prisma enum, how it settles, its initial payment
 * status, and whether it can currently complete a checkout. The checkout service
 * knows nothing method-specific: it resolves a provider by id and delegates.
 * New gateways (eSewa, PayPal) implement this interface without touching callers.
 *
 * Pure/deterministic; no Prisma, no React. The repository records payment rows
 * from the provider's declarations.
 */

import type { PaymentMethodId } from "@/domain/payment";

/** How a method settles: at delivery (COD) or via an external gateway. */
export type PaymentSettlement = "on_delivery" | "gateway";

/** Prisma `PaymentMethod` enum values used at launch. */
export type PrismaPaymentMethod = "COD" | "KHALTI" | "ESEWA";

/** Prisma `PaymentStatus` values a new order's payment can start in. */
export type PrismaPaymentStatus = "PENDING" | "PAID";

export interface PaymentProvider {
  readonly id: PaymentMethodId;
  readonly prismaMethod: PrismaPaymentMethod;
  readonly settlement: PaymentSettlement;
  /** The payment status a freshly-placed order starts in for this method. */
  readonly initialStatus: PrismaPaymentStatus;
  /**
   * Throw `PaymentUnavailableError` if this method cannot currently complete a
   * checkout (e.g. a gateway that isn't wired yet). Called before the order
   * transaction, so an unusable method never creates an order.
   */
  assertUsable(): void;
}
