/**
 * Product read-model aggregates — the denormalized fields stored on Product
 * (min price, min compare-at, in-stock) so listings sort/filter without loading
 * every variant (TD-011). Pure: composes `pricing` + `inventory` (single source
 * of truth), so the seed and the recompute service produce identical values.
 */

import { isProductInStock, type StockLevel } from "@/features/inventory";

import { lowestVariantPrice, type VariantPrice } from "./pricing";

export interface ProductAggregates {
  minPriceInPaisa: number | null;
  minCompareAtPaisa: number | null;
  inStock: boolean;
}

export function computeProductAggregates(
  variants: (VariantPrice & StockLevel)[],
): ProductAggregates {
  if (variants.length === 0) {
    return { minPriceInPaisa: null, minCompareAtPaisa: null, inStock: false };
  }
  const price = lowestVariantPrice(variants);
  return {
    minPriceInPaisa: price.priceInPaisa,
    minCompareAtPaisa: price.compareAtPaisa ?? null,
    inStock: isProductInStock(variants),
  };
}
