/**
 * Cart feature domain types.
 *
 * The cart's line + totals *contracts* live in `@/domain/cart` (the API-first
 * layer, shared across features and re-exported from this feature's barrel).
 * This file adds the feature-internal shapes the mutation/validation operations
 * work with — quantities and stock, never money (money math is server-side and
 * lives in `computeCartTotals`).
 */

/** Bounds applied to every cart quantity, everywhere (UI, API, domain). */
export const CART_QUANTITY = {
  /** A line must have at least this many units, or it is removed. */
  min: 1,
  /**
   * Hard per-line cap, independent of stock. Guards against absurd quantities
   * (typos, abuse) before stock is even consulted. Real availability caps below
   * this via {@link StockMap}.
   */
  max: 99,
} as const;

/** Available (buyable) units per variant id — the live stock snapshot. */
export type StockMap = Record<string, number>;

/** What happened to a line when reconciled against live stock. */
export interface InventoryIssue {
  variantId: string;
  /** `removed`: no stock left (or variant gone). `reduced`: capped to available. */
  type: "removed" | "reduced";
  /** Quantity the line asked for. */
  requested: number;
  /** Quantity actually available (0 for `removed`). */
  available: number;
}

/** Result of reconciling cart lines against live inventory. */
export interface InventoryValidation {
  /** Lines after clamping/removal — safe to price and persist. */
  lines: import("@/domain/cart").CartLine[];
  /** Adjustments made, for user messaging ("1 item is now out of stock"). */
  issues: InventoryIssue[];
}
