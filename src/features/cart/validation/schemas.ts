/**
 * Cart request validation (zod) — the trust boundary for every write.
 *
 * Only a variant id and a quantity ever cross the wire; prices, titles, and
 * totals are always derived server-side from the database, so there is nothing
 * for a client to tamper with. Quantities are bounded here and re-clamped to
 * live stock in the repository.
 */

import { z } from "zod";

import { CART_QUANTITY } from "../domain/types";

/**
 * A catalog id (cuid). Constrained to a safe charset + length — not to reject
 * legitimate ids, but to keep obviously malformed/oversized input out of the
 * repository (Prisma is already parameterized).
 */
const idSchema = z
  .string()
  .min(1)
  .max(64)
  .regex(/^[a-zA-Z0-9_-]+$/, "Invalid id");

/** POST /api/cart — add an item. Quantity must be a positive, bounded integer. */
export const addItemSchema = z.object({
  variantId: idSchema,
  quantity: z.number().int().min(CART_QUANTITY.min).max(CART_QUANTITY.max),
});

/** PATCH /api/cart — set a line quantity. 0 is allowed and removes the line. */
export const updateItemSchema = z.object({
  variantId: idSchema,
  quantity: z.number().int().min(0).max(CART_QUANTITY.max),
});

/** DELETE /api/cart/item — remove a line. */
export const removeItemSchema = z.object({
  variantId: idSchema,
});

export type AddItemInput = z.infer<typeof addItemSchema>;
export type UpdateItemInput = z.infer<typeof updateItemSchema>;
export type RemoveItemInput = z.infer<typeof removeItemSchema>;
