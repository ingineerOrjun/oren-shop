import { z } from "zod";

/**
 * Catalog input validation (zod) — parse untrusted query params at the boundary.
 * The PLP/search routes (B2/B5) parse `searchParams` with these; repositories
 * receive already-validated values.
 */

export const productSortSchema = z
  .enum(["newest", "relevance", "price_asc", "price_desc", "rating"])
  .default("newest");

export type ProductSort = z.infer<typeof productSortSchema>;

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(60).default(24),
});

export const catalogListQuerySchema = paginationSchema.extend({
  sort: productSortSchema,
  brand: z.string().trim().min(1).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
});

export type CatalogListQuery = z.infer<typeof catalogListQuerySchema>;
