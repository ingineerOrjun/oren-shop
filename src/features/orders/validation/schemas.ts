/**
 * Orders request validation (zod). The admin never sends a free-form status —
 * it must be one of the 9 lifecycle statuses; the state machine then decides if
 * the *transition* is legal. List queries bound pagination + search.
 */

import { z } from "zod";

export const orderStatusSchema = z.enum([
  "pending",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "refunded",
]);

/** PATCH admin order status body. */
export const statusUpdateSchema = z.object({
  status: orderStatusSchema,
});

/** Admin order-list query params. */
export const adminOrderQuerySchema = z.object({
  search: z.string().trim().max(80).optional(),
  status: orderStatusSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
});

export type StatusUpdateInput = z.infer<typeof statusUpdateSchema>;
export type AdminOrderQueryInput = z.infer<typeof adminOrderQuerySchema>;
