import { describe, expect, it } from "vitest";

import {
  toBrand,
  toCategoryNode,
  toProductDetail,
  toProductListItem,
  type BrandRow,
  type CategoryRow,
  type ProductDetailRow,
  type ProductListRow,
} from "./mappers";

const listRow: ProductListRow = {
  id: "p1",
  slug: "earbuds",
  title: "Earbuds Pro",
  brand: { name: "TechNova" },
  category: { slug: "audio" },
  images: [{ url: "https://img/x.jpg", alt: null }],
  variants: [
    { priceInPaisa: 499900, compareAtPriceInPaisa: 699900, stockOnHand: 5, stockReserved: 1 },
    { priceInPaisa: 459900, compareAtPriceInPaisa: null, stockOnHand: 0, stockReserved: 0 },
  ],
};

describe("toProductListItem", () => {
  it("derives the lowest price, image, brand, and stock", () => {
    const item = toProductListItem(listRow);
    expect(item).toMatchObject({
      id: "p1",
      slug: "earbuds",
      title: "Earbuds Pro",
      priceInPaisa: 459900, // cheapest variant
      brandName: "TechNova",
      categorySlug: "audio",
      inStock: true, // first variant has availability
    });
    expect(item.compareAtPaisa).toBeUndefined(); // cheapest variant has no compare-at
    expect(item.imageUrl).toBe("https://img/x.jpg");
    expect(item.imageAlt).toBe("Earbuds Pro"); // falls back to title
  });

  it("falls back to a placeholder image when none", () => {
    const item = toProductListItem({ ...listRow, images: [] });
    expect(item.imageUrl).toContain("placeholder");
  });

  it("is out of stock when no variant has availability", () => {
    const item = toProductListItem({
      ...listRow,
      variants: [{ priceInPaisa: 1000, compareAtPriceInPaisa: null, stockOnHand: 2, stockReserved: 2 }],
    });
    expect(item.inStock).toBe(false);
  });
});

const detailRow: ProductDetailRow = {
  id: "p2",
  slug: "phone-x1",
  title: "Smartphone X1",
  description: "Great phone",
  brand: { id: "b1", slug: "technova", name: "TechNova", logoUrl: null },
  category: { id: "c1", slug: "mobiles", name: "Mobiles" },
  images: [{ url: "https://img/a.jpg", alt: "front" }],
  options: [
    { name: "Color", values: [{ value: "Black" }, { value: "Silver" }] },
    { name: "Storage", values: [{ value: "128GB" }] },
  ],
  variants: [
    {
      id: "v1",
      sku: "phone-x1-black-128gb",
      priceInPaisa: 3499900,
      compareAtPriceInPaisa: 3999900,
      stockOnHand: 3,
      stockReserved: 0,
      optionValues: [
        { optionValue: { value: "Black", option: { name: "Color" } } },
        { optionValue: { value: "128GB", option: { name: "Storage" } } },
      ],
    },
  ],
};

describe("toProductDetail", () => {
  it("maps brand, category, options, and variant options", () => {
    const d = toProductDetail(detailRow);
    expect(d.brand?.name).toBe("TechNova");
    expect(d.category?.slug).toBe("mobiles");
    expect(d.options).toEqual([
      { name: "Color", values: ["Black", "Silver"] },
      { name: "Storage", values: ["128GB"] },
    ]);
    expect(d.variants[0].options).toEqual([
      { name: "Color", value: "Black" },
      { name: "Storage", value: "128GB" },
    ]);
    expect(d.priceInPaisa).toBe(3499900);
    expect(d.compareAtPaisa).toBe(3999900);
    expect(d.inStock).toBe(true);
    expect(d.variants[0].availableStock).toBe(3);
  });
});

describe("toCategoryNode / toBrand", () => {
  it("maps a category with children", () => {
    const row: CategoryRow = {
      id: "c1",
      slug: "electronics",
      name: "Electronics",
      description: null,
      imageUrl: null,
      parentId: null,
      children: [
        { id: "c2", slug: "audio", name: "Audio", description: null, imageUrl: null, parentId: "c1" },
      ],
    };
    const node = toCategoryNode(row);
    expect(node.children?.[0].slug).toBe("audio");
    expect(node.parentId).toBeUndefined();
  });

  it("maps a brand", () => {
    const row: BrandRow = { id: "b1", slug: "technova", name: "TechNova", logoUrl: null };
    expect(toBrand(row)).toEqual({ id: "b1", slug: "technova", name: "TechNova", logoUrl: undefined });
  });
});
