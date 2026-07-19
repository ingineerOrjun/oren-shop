/**
 * Cart error taxonomy — a small, typed set of failure modes the repository
 * raises and the API maps to HTTP status + a stable machine code. Keeping codes
 * here (no Prisma, no Next) lets client, server, and tests share them.
 */

export type CartErrorCode =
  | "VARIANT_UNAVAILABLE" // variant missing, soft-deleted, or product not purchasable
  | "OUT_OF_STOCK" // zero units available
  | "CART_NOT_FOUND" // operating on a cart that doesn't exist
  | "INVALID_REQUEST"; // failed validation (used at the API boundary)

const STATUS: Record<CartErrorCode, number> = {
  VARIANT_UNAVAILABLE: 422,
  OUT_OF_STOCK: 409,
  CART_NOT_FOUND: 404,
  INVALID_REQUEST: 422,
};

/** A domain-level cart failure with a stable code and matching HTTP status. */
export class CartError extends Error {
  readonly code: CartErrorCode;
  readonly status: number;

  constructor(code: CartErrorCode, message: string) {
    super(message);
    this.name = "CartError";
    this.code = code;
    this.status = STATUS[code];
  }
}

/** Narrowing guard for {@link CartError}. */
export function isCartError(error: unknown): error is CartError {
  return error instanceof CartError;
}
