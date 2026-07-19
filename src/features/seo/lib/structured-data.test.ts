import { describe, expect, it } from "vitest";

import type { ProductDetail, ProductListItem } from "@/features/catalog";

import {
  breadcrumbListLd,
  collectionPageLd,
  itemListLd,
  organizationLd,
  productLd,
  websiteLd,
} from "./structured-data";

const product: ProductDetail = {
  id: "p1",
  slug: "earbuds",
  title: "Earbuds Pro",
  description: "Great sound",
  brand: { id: "b1", slug: "technova", name: "TechNova" },
  category: { id: "c1", slug: "audio", name: "Audio" },
  images: [{ url: "https://img/a.jpg", alt: "front" }],
  options: [],
  variants: [
    { id: "v1", sku: "earbuds-black", priceInPaisa: 499900, options: [], inStock: true, availableStock: 5 },
  ],
  priceInPaisa: 499900,
  inStock: true,
};

describe("structured-data builders", () => {
  it("organizationLd is a valid Organization", () => {
    const ld = organizationLd();
    expect(ld["@type"]).toBe("Organization");
    expect(ld.name).toBeTruthy();
    expect(ld.url).toMatch(/^https?:\/\//);
  });

  it("websiteLd includes a SearchAction with the query token", () => {
    const ld = websiteLd() as { potentialAction: { target: { urlTemplate: string } } };
    expect(ld.potentialAction.target.urlTemplate).toContain("{search_term_string}");
  });

  it("breadcrumbListLd numbers positions from 1", () => {
    const ld = breadcrumbListLd([
      { name: "Home", url: "https://x/" },
      { name: "Audio", url: "https://x/c/audio" },
    ]) as { itemListElement: { position: number }[] };
    expect(ld.itemListElement.map((i) => i.position)).toEqual([1, 2]);
  });

  it("itemListLd counts items", () => {
    const items = [{ slug: "a", title: "A" }] as ProductListItem[];
    const ld = itemListLd(items, (s) => `https://x/p/${s}`) as { numberOfItems: number };
    expect(ld.numberOfItems).toBe(1);
  });

  it("collectionPageLd is a CollectionPage", () => {
    expect(collectionPageLd({ name: "Deals", url: "https://x/collections/deals" })["@type"]).toBe(
      "CollectionPage",
    );
  });

  it("productLd omits aggregateRating without reviews, includes offer", () => {
    const ld = productLd(product, "https://x/p/earbuds") as Record<string, unknown> & {
      offers: { priceCurrency: string; availability: string };
    };
    expect(ld.aggregateRating).toBeUndefined();
    expect(ld.offers.priceCurrency).toBe("NPR");
    expect(ld.offers.availability).toContain("InStock");
    expect(ld.sku).toBe("earbuds-black");
  });

  it("productLd includes aggregateRating only with real reviews", () => {
    const ld = productLd({ ...product, rating: 4.5, reviewCount: 12 }, "https://x/p/earbuds") as {
      aggregateRating?: { ratingValue: number; reviewCount: number };
    };
    expect(ld.aggregateRating).toEqual({
      "@type": "AggregateRating",
      ratingValue: 4.5,
      reviewCount: 12,
    });
  });
});
