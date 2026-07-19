/**
 * Inventory availability — single source of truth for "is it buyable?".
 *
 * Stock is variant-level. Available = on-hand minus reserved (held by in-progress
 * checkouts). The ledger that *writes* stock (InventoryMovement) lands with M2;
 * this read-model logic is what catalog/PDP consume today.
 */

export interface StockLevel {
  stockOnHand: number;
  stockReserved: number;
}

/** Units a customer can actually buy right now (never negative). */
export function availableStock(level: StockLevel): number {
  return Math.max(0, level.stockOnHand - level.stockReserved);
}

/** Whether a single variant is purchasable. */
export function isInStock(level: StockLevel): boolean {
  return availableStock(level) > 0;
}

/** Whether a product (any of its variants) is purchasable. */
export function isProductInStock(levels: StockLevel[]): boolean {
  return levels.some(isInStock);
}

/** Total available across a product's variants. */
export function totalAvailable(levels: StockLevel[]): number {
  return levels.reduce((sum, l) => sum + availableStock(l), 0);
}
