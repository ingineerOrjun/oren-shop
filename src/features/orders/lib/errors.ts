/**
 * Orders error taxonomy — typed failures mapped to a stable code + HTTP status.
 * No Prisma/Next, so client, server, and tests share them.
 */

export type OrderErrorCode =
  | "ORDER_NOT_FOUND"
  | "INVALID_TRANSITION" // illegal status change (state machine)
  | "PAYMENT_PENDING" // gateway payment unresolved — cancel via the payment flow
  | "FORBIDDEN" // not authorized to view/act on this order
  | "INVALID_REQUEST";

const STATUS: Record<OrderErrorCode, number> = {
  ORDER_NOT_FOUND: 404,
  INVALID_TRANSITION: 409,
  PAYMENT_PENDING: 409,
  FORBIDDEN: 403,
  INVALID_REQUEST: 422,
};

export class OrderError extends Error {
  readonly code: OrderErrorCode;
  readonly status: number;
  constructor(code: OrderErrorCode, message: string) {
    super(message);
    this.name = "OrderError";
    this.code = code;
    this.status = STATUS[code];
  }
}

export function isOrderError(error: unknown): error is OrderError {
  return error instanceof OrderError;
}
