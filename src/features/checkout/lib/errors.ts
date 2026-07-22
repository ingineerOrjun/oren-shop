/**
 * Checkout error taxonomy — a small, typed set of failure modes mapped to a
 * stable machine code + HTTP status. No Prisma/Next, so client, server, and
 * tests share them. Order-creation failures roll back the transaction and
 * surface one of these.
 */

export type CheckoutErrorCode =
  | "EMPTY_CART" // no purchasable items to check out
  | "OUT_OF_STOCK" // a line's stock is insufficient at commit time
  | "ITEM_UNAVAILABLE" // a variant/product became unpurchasable
  | "PAYMENT_UNAVAILABLE" // chosen payment method can't complete a checkout
  | "INVALID_REQUEST"; // failed validation at the API boundary

const STATUS: Record<CheckoutErrorCode, number> = {
  EMPTY_CART: 409,
  OUT_OF_STOCK: 409,
  ITEM_UNAVAILABLE: 409,
  PAYMENT_UNAVAILABLE: 422,
  INVALID_REQUEST: 422,
};

/** A checkout failure with a stable code + matching HTTP status. */
export class CheckoutError extends Error {
  readonly code: CheckoutErrorCode;
  readonly status: number;

  constructor(code: CheckoutErrorCode, message: string) {
    super(message);
    this.name = "CheckoutError";
    this.code = code;
    this.status = STATUS[code];
  }
}

/** Chosen payment method can't currently complete a checkout (e.g. gateway stub). */
export class PaymentUnavailableError extends CheckoutError {
  constructor(message: string) {
    super("PAYMENT_UNAVAILABLE", message);
    this.name = "PaymentUnavailableError";
  }
}

export function isCheckoutError(error: unknown): error is CheckoutError {
  return error instanceof CheckoutError;
}
