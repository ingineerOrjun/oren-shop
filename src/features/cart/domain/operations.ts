/**
 * Cart operations — pure, deterministic transforms over `CartLine[]`.
 *
 * These are the single source of truth for *how a cart changes* (add, remove,
 * re-quantify, merge, reconcile against stock). They never touch money — line
 * and cart money math lives in `computeCartTotals`/`computeLineTotal`
 * (`@/domain/cart`) — and never touch Prisma. The repository and the client
 * context both apply these so optimistic (client) and authoritative (server)
 * results converge on identical logic.
 *
 * Lines are keyed by `variantId` (the purchasable unit). Every function returns
 * a NEW array — inputs are never mutated.
 */

import type { CartLine } from "@/domain/cart";

import { CART_QUANTITY, type InventoryIssue, type InventoryValidation, type StockMap } from "./types";

/**
 * Clamp a requested quantity to a valid integer within `[min, cap]`, where
 * `cap` is the smaller of the hard per-line max and any stock limit provided.
 * Non-finite / fractional inputs are floored into range.
 */
export function validateQuantity(quantity: number, maxStock?: number): number {
  const cap = Math.min(CART_QUANTITY.max, maxStock ?? CART_QUANTITY.max);
  if (!Number.isFinite(quantity)) return CART_QUANTITY.min;
  const floored = Math.floor(quantity);
  return Math.max(CART_QUANTITY.min, Math.min(floored, Math.max(CART_QUANTITY.min, cap)));
}

/** Total unit count across all lines (the header badge / item count). */
export function countItems(lines: CartLine[]): number {
  return lines.reduce((n, line) => n + line.quantity, 0);
}

/**
 * Add a line, or increment the matching variant's quantity if already present.
 * The resulting quantity is clamped to the line's `maxQuantity` (stock cap).
 * Adding an existing variant moves it to reflect the latest add but preserves
 * list position (Shopify-style: quantities merge, order is stable).
 */
export function addLine(lines: CartLine[], incoming: CartLine): CartLine[] {
  const index = lines.findIndex((l) => l.variantId === incoming.variantId);
  if (index === -1) {
    return [...lines, { ...incoming, quantity: validateQuantity(incoming.quantity, incoming.maxQuantity) }];
  }
  const existing = lines[index];
  const merged: CartLine = {
    ...existing,
    quantity: validateQuantity(existing.quantity + incoming.quantity, existing.maxQuantity),
  };
  const next = [...lines];
  next[index] = merged;
  return next;
}

/** Remove the line for a variant (no-op if absent). */
export function removeLine(lines: CartLine[], variantId: string): CartLine[] {
  return lines.filter((l) => l.variantId !== variantId);
}

/**
 * Set an exact quantity for a variant's line. A quantity that clamps to below
 * `min` removes the line (the stepper hitting 0 / a "remove" affordance).
 */
export function changeLineQuantity(lines: CartLine[], variantId: string, quantity: number): CartLine[] {
  if (!Number.isFinite(quantity) || Math.floor(quantity) < CART_QUANTITY.min) {
    return removeLine(lines, variantId);
  }
  return lines.map((l) =>
    l.variantId === variantId ? { ...l, quantity: validateQuantity(quantity, l.maxQuantity) } : l,
  );
}

/**
 * Merge a guest cart into a user cart (used when a guest signs in — M3).
 * Quantities for shared variants sum (clamped to stock); guest-only lines are
 * appended. The user cart's lines take precedence for shared metadata (price,
 * label) since they were loaded in the same authoritative pass.
 */
export function mergeLines(userLines: CartLine[], guestLines: CartLine[]): CartLine[] {
  let result = [...userLines];
  for (const guestLine of guestLines) {
    result = addLine(result, guestLine);
  }
  return result;
}

/**
 * Reconcile lines against a live stock snapshot: drop lines whose variant has
 * no available units, cap lines that exceed availability, and report every
 * adjustment. This is what makes "server always recalculates" true for stock —
 * the caller prices the returned `lines`, never the raw request.
 */
export function validateInventory(lines: CartLine[], stock: StockMap): InventoryValidation {
  const nextLines: CartLine[] = [];
  const issues: InventoryIssue[] = [];

  for (const line of lines) {
    const variantId = line.variantId;
    // A line with no variant can't be stock-checked — keep it untouched.
    if (!variantId) {
      nextLines.push(line);
      continue;
    }
    const available = stock[variantId] ?? 0;
    if (available < CART_QUANTITY.min) {
      issues.push({ variantId, type: "removed", requested: line.quantity, available: 0 });
      continue;
    }
    if (line.quantity > available) {
      issues.push({ variantId, type: "reduced", requested: line.quantity, available });
      nextLines.push({ ...line, quantity: available, maxQuantity: available });
      continue;
    }
    // In stock and within bounds — keep, but refresh the stock cap.
    nextLines.push({ ...line, maxQuantity: available });
  }

  return { lines: nextLines, issues };
}
