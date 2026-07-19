import type { ProductDetail, ProductListItem } from "@/features/catalog";
import { paisaToRupees } from "@/lib/money";

import { absoluteUrl, CURRENCY, SITE_NAME, SITE_URL } from "../constants";

/**
 * schema.org structured-data builders — pure functions returning plain objects
 * rendered by <JsonLd>. Single source of truth for all catalog/site markup.
 * Validate against Google's Rich Results test. See docs/SEO_STRATEGY.md §4.
 */

/** Global Organization node (logo, name, contact). Emit once (root layout). */
export function organizationLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl("/icon.png"),
    areaServed: "NP",
  };
}

/** WebSite node with a SearchAction (enables the sitelinks search box). */
export function websiteLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/** BreadcrumbList from a root→current trail of { name, url }. */
export function breadcrumbListLd(trail: { name: string; url: string }[]): Record<string, unknown> {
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

/** ItemList of products for a PLP/collection. */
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

/** CollectionPage node for category/collection pages. */
export function collectionPageLd(input: {
  name: string;
  url: string;
  description?: string;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: input.name,
    url: input.url,
    ...(input.description ? { description: input.description } : {}),
  };
}

/**
 * Product node with AggregateOffer. `aggregateRating` is placeholder-safe — it
 * is ONLY emitted when there are real reviews (never fabricated → avoids a
 * Google manual action). Reviews arrive in M5.
 */
export function productLd(product: ProductDetail, url: string): Record<string, unknown> {
  const hasRating =
    typeof product.rating === "number" &&
    typeof product.reviewCount === "number" &&
    product.reviewCount > 0;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.images.map((i) => i.url),
    sku: product.variants[0]?.sku,
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand.name } } : {}),
    ...(hasRating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          },
        }
      : {}),
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: CURRENCY,
      lowPrice: paisaToRupees(product.priceInPaisa),
      offerCount: product.variants.length,
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url,
    },
  };
}
