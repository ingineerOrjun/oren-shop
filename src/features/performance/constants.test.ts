import { describe, expect, it } from "vitest";

import { CACHE_TAGS, REVALIDATE } from "./constants";

describe("cache policies", () => {
  it("all revalidate windows are positive integers (seconds)", () => {
    for (const [key, seconds] of Object.entries(REVALIDATE)) {
      expect(seconds, key).toBeGreaterThan(0);
      expect(Number.isInteger(seconds), key).toBe(true);
    }
  });

  it("stable data caches longer than volatile listings", () => {
    expect(REVALIDATE.product).toBeGreaterThan(REVALIDATE.catalogList);
    expect(REVALIDATE.category).toBeGreaterThan(REVALIDATE.catalogList);
  });

  it("exposes non-empty invalidation tags", () => {
    expect(CACHE_TAGS.products).toBeTruthy();
    expect(CACHE_TAGS.categories).toBeTruthy();
  });
});
