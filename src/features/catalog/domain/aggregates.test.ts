import { describe, expect, it } from "vitest";

import { computeProductAggregates } from "./aggregates";

describe("computeProductAggregates", () => {
  it("takes the min price and its compare-at, and any-in-stock", () => {
    expect(
      computeProductAggregates([
        { priceInPaisa: 500000, compareAtPaisa: 600000, stockOnHand: 0, stockReserved: 0 },
        { priceInPaisa: 450000, compareAtPaisa: 520000, stockOnHand: 5, stockReserved: 2 },
      ]),
    ).toEqual({ minPriceInPaisa: 450000, minCompareAtPaisa: 520000, inStock: true });
  });

  it("marks out of stock when no variant is available", () => {
    expect(
      computeProductAggregates([{ priceInPaisa: 1000, compareAtPaisa: undefined, stockOnHand: 2, stockReserved: 2 }]),
    ).toEqual({ minPriceInPaisa: 1000, minCompareAtPaisa: null, inStock: false });
  });

  it("handles a product with no variants", () => {
    expect(computeProductAggregates([])).toEqual({
      minPriceInPaisa: null,
      minCompareAtPaisa: null,
      inStock: false,
    });
  });
});
