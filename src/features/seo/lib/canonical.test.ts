import { describe, expect, it } from "vitest";

import { categoryCanonical } from "./canonical";

describe("categoryCanonical", () => {
  it("clean category → self-canonical, indexable", () => {
    expect(categoryCanonical({ basePath: "/c/electronics", page: 1, hasActiveFilters: false })).toEqual({
      canonical: "/c/electronics",
      robots: { index: true, follow: true },
    });
  });

  it("paginated (no filters) → keeps page in canonical, still indexable", () => {
    expect(categoryCanonical({ basePath: "/c/electronics", page: 3, hasActiveFilters: false })).toEqual({
      canonical: "/c/electronics?page=3",
      robots: { index: true, follow: true },
    });
  });

  it("faceted → drops facets from canonical, noindex,follow", () => {
    expect(categoryCanonical({ basePath: "/c/electronics", page: 2, hasActiveFilters: true })).toEqual({
      canonical: "/c/electronics?page=2",
      robots: { index: false, follow: true },
    });
  });
});
