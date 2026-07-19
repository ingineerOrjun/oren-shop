/**
 * Performance constants — cache durations (seconds) and invalidation tags.
 * Single source of truth so revalidation windows and tags never drift.
 *
 * SECURITY: only **public** catalog data is cached here. User-specific data
 * (cart, account, orders) must NEVER pass through these shared caches.
 */

/** Revalidation windows (seconds). Balance freshness vs. DB load at scale. */
export const REVALIDATE = {
  /** PDP product detail — changes rarely. */
  product: 3600,
  /** Category tree / resolution — very stable. */
  category: 3600,
  /** PLP list + facets — change more often (stock, new products). */
  catalogList: 300,
  /** Home strips (new arrivals, category shortcuts). */
  home: 600,
  /** Sitemap regeneration. */
  sitemap: 3600,
} as const;

/** Cache tags for targeted revalidation (`revalidateTag`) on writes. */
export const CACHE_TAGS = {
  products: "products",
  categories: "categories",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];
