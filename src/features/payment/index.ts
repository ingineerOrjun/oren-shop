/**
 * Payment feature — public API. Owns the gateway payment lifecycle for Khalti
 * (initiate → verify → settle) behind a gateway abstraction (real API + local
 * mock), with idempotent, retry-safe, duplicate-callback-proof settlement.
 * Reserved stock is committed on success and released on failure/expiry via the
 * inventory ledger. Server-only (no client components).
 */

export {
  cancelReservation,
  initiatePayment,
  releaseExpiredReservations,
  retryPayment,
  verifyPayment,
  type InitiateInput,
} from "./server/payment.service";
export { paymentRepository, type SettleOutcome, type SettleResult } from "./server/payment.repository";

// Gateway
export { isMockGateway, khaltiGateway, setKhaltiGateway } from "./gateway/registry";
export { completeMockPayment, type MockOutcome } from "./gateway/mock-gateway";
export type { KhaltiGateway, KhaltiInitiateInput, KhaltiLookupResult, KhaltiStatus } from "./gateway/types";

// Errors + validation
export { PaymentError, isPaymentError, type PaymentErrorCode } from "./lib/errors";
export { callbackQuerySchema, mockCompleteSchema, type MockCompleteInput } from "./validation/schemas";
