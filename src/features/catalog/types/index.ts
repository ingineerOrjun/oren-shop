import type { ProductListItem } from "../domain/types";
import type { ProductSort } from "../validation/schemas";

/**
 * Repository contract types (no Prisma/db imports) so client components can
 * import them without pulling server code into the browser bundle.
 */

export interface ProductListResult {
  items: ProductListItem[];
  total: number;
  page: number;
  perPage: number;
}

export interface ProductListParams {
  categoryIds?: string[];
  brandSlugs?: string[];
  minPriceInPaisa?: number;
  maxPriceInPaisa?: number;
  inStockOnly?: boolean;
  sort?: ProductSort;
  page?: number;
  perPage?: number;
}

export interface CatalogFacets {
  brands: { slug: string; name: string; count: number }[];
  priceMinPaisa: number;
  priceMaxPaisa: number;
}
