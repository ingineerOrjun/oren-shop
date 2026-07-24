/**
 * Payment error taxonomy — typed failures mapped to a stable code + HTTP status.
 * No Prisma/Next, so client, server, and tests share them.
 */

export type PaymentErrorCode =
  | "PAYMENT_NOT_FOUND"
  | "GATEWAY_ERROR" // the gateway call itself failed (network/5xx)
  | "NOT_RETRIABLE" // retry attempted on a payment that's already settled
  | "INVALID_REQUEST";

const STATUS: Record<PaymentErrorCode, number> = {
  PAYMENT_NOT_FOUND: 404,
  GATEWAY_ERROR: 502,
  NOT_RETRIABLE: 409,
  INVALID_REQUEST: 422,
};

export class PaymentError extends Error {
  readonly code: PaymentErrorCode;
  readonly status: number;
  constructor(code: PaymentErrorCode, message: string) {
    super(message);
    this.name = "PaymentError";
    this.code = code;
    this.status = STATUS[code];
  }
}

export function isPaymentError(error: unknown): error is PaymentError {
  return error instanceof PaymentError;
}
