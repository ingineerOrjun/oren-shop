import { paisaToRupees } from "@/lib/money";

import type { ProductDetail, ProductListItem } from "../domain/types";

/**
 * schema.org structured-data builders for catalog pages. Pure — they return
 * plain objects rendered by <JsonLd>. See docs/SEO_STRATEGY.md.
 */

/** BreadcrumbList from a category ancestry (root → current) under a base URL. */
export function breadcrumbListLd(
  trail: { name: string; url: string }[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** ItemList of products (for a PLP), linking each to its product URL. */
export function itemListLd(
  products: ProductListItem[],
  productUrl: (slug: string) => string,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: productUrl(p.slug),
      name: p.title,
    })),
  };
}

/** Product structured data (for the PDP). */
export function productLd(
  product: ProductDetail,
  url: string,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.images.map((i) => i.url),
    sku: product.variants[0]?.sku,
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "NPR",
      lowPrice: paisaToRupees(product.priceInPaisa),
      offerCount: product.variants.length,
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url,
    },
  };
}
