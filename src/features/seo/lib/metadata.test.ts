import { describe, expect, it } from "vitest";

import type { ProductDetail } from "@/features/catalog";

import {
  generateCategoryMetadata,
  generateProductMetadata,
  generateSearchMetadata,
  generateStaticMetadata,
} from "./metadata";

const product = {
  slug: "earbuds",
  title: "Earbuds Pro",
  description: "Great sound",
  brand: { id: "b1", slug: "technova", name: "TechNova" },
  images: [{ url: "https://img/a.jpg", alt: "front" }],
  variants: [],
  priceInPaisa: 499900,
  inStock: true,
  options: [],
  id: "p1",
} as ProductDetail;

describe("generateProductMetadata", () => {
  it("builds title (with brand), canonical, robots, and OG images", () => {
    const m = generateProductMetadata(product);
    expect(m.title).toBe("Earbuds Pro — TechNova");
    expect(m.alternates?.canonical).toBe("/p/earbuds");
    expect(m.robots).toEqual({ index: true, follow: true });
    expect(m.openGraph?.images).toBeTruthy();
    expect(m.twitter).toBeTruthy();
  });
});

describe("generateCategoryMetadata", () => {
  const cat = { name: "Electronics", description: undefined };

  it("clean category is indexable, self-canonical", () => {
    const m = generateCategoryMetadata(cat, { basePath: "/c/electronics", page: 1, hasActiveFilters: false });
    expect(m.title).toBe("Electronics in Nepal");
    expect(m.alternates?.canonical).toBe("/c/electronics");
    expect(m.robots).toEqual({ index: true, follow: true });
  });

  it("faceted category is noindex", () => {
    const m = generateCategoryMetadata(cat, { basePath: "/c/electronics", page: 1, hasActiveFilters: true });
    expect(m.robots).toEqual({ index: false, follow: true });
  });
});

describe("generateSearchMetadata / generateStaticMetadata", () => {
  it("search is always noindex, follow", () => {
    expect(generateSearchMetadata("earbuds").robots).toEqual({ index: false, follow: true });
  });

  it("static uses the given path as canonical", () => {
    expect(generateStaticMetadata({ title: "About", path: "/about" }).alternates?.canonical).toBe("/about");
  });
});
