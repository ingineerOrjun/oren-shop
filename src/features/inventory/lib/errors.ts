/**
 * Inventory error taxonomy — typed failures for stock operations. No Prisma/Next,
 * so callers (checkout, payment) and tests share them.
 */

export type InventoryErrorCode = "OUT_OF_STOCK";

/** Insufficient available stock for a reserve/sell. Callers map to a 409. */
export class InventoryError extends Error {
  readonly code: InventoryErrorCode;
  constructor(code: InventoryErrorCode, message: string) {
    super(message);
    this.name = "InventoryError";
    this.code = code;
  }
}

export function isInventoryError(error: unknown): error is InventoryError {
  return error instanceof InventoryError;
}
