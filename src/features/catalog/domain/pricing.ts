/**
 * Catalog pricing — derive a product's display price from its variants.
 * A product shows the lowest variant price (the "from" price) and that variant's
 * compare-at (only when it's a genuine markdown). Single source of truth.
 */

export interface VariantPrice {
  priceInPaisa: number;
  compareAtPaisa?: number;
}

export interface ProductPrice {
  priceInPaisa: number;
  compareAtPaisa?: number;
}

/** Lowest-priced variant's price + its compare-at (if it's a real discount). */
export function lowestVariantPrice(variants: VariantPrice[]): ProductPrice {
  if (variants.length === 0) return { priceInPaisa: 0 };

  const cheapest = variants.reduce((min, v) =>
    v.priceInPaisa < min.priceInPaisa ? v : min,
  );

  const onSale =
    typeof cheapest.compareAtPaisa === "number" &&
    cheapest.compareAtPaisa > cheapest.priceInPaisa;

  return {
    priceInPaisa: cheapest.priceInPaisa,
    compareAtPaisa: onSale ? cheapest.compareAtPaisa : undefined,
  };
}
