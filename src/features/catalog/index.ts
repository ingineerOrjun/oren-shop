/**
 * Catalog feature — public server/data API.
 * Server consumers (route handlers, pages) import from here. Client components
 * live under `./components` and are imported directly by pages (keeps server-only
 * repository code out of the client bundle).
 */

// Repositories (server-only consumers of Prisma)
export { productRepository } from "./server/product.repository";
export { categoryRepository, type ResolvedCategory } from "./server/category.repository";
export { brandRepository } from "./server/brand.repository";
export { recomputeProductAggregates } from "./server/aggregates";

// Contract types (no Prisma imports)
export type { CatalogFacets, ProductListParams, ProductListResult } from "./types";
export type {
  Brand,
  CatalogImage,
  CategoryNode,
  ProductDetail,
  ProductListItem,
  ProductOptionGroup,
  ProductVariantView,
  VariantOption,
} from "./domain/types";

// Domain logic
export { lowestVariantPrice, type ProductPrice, type VariantPrice } from "./domain/pricing";
export { computeProductAggregates, type ProductAggregates } from "./domain/aggregates";
export { estimateDelivery, type DeliveryEstimate } from "./domain/delivery";

// URL state + structured data (pure)
export {
  buildCatalogHref,
  hasActiveFilters,
  parseCatalogParams,
  type CatalogFilterState,
} from "./lib/url";
export { breadcrumbListLd, itemListLd, productLd } from "./lib/structured-data";

// Validation
export {
  catalogListQuerySchema,
  paginationSchema,
  productSortSchema,
  type CatalogListQuery,
  type ProductSort,
} from "./validation/schemas";
