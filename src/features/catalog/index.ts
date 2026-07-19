/**
 * Catalog feature — public API.
 * Other features/UI import from here only, never from internal paths.
 */

// Repositories (server-only consumers of Prisma)
export { productRepository, type ProductListResult } from "./server/product.repository";
export { categoryRepository } from "./server/category.repository";
export { brandRepository } from "./server/brand.repository";

// Domain contracts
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
export { estimateDelivery, type DeliveryEstimate } from "./domain/delivery";

// Validation
export {
  catalogListQuerySchema,
  paginationSchema,
  productSortSchema,
  type CatalogListQuery,
  type ProductSort,
} from "./validation/schemas";
