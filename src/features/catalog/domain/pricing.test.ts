import { describe, expect, it } from "vitest";

import { lowestVariantPrice } from "./pricing";

describe("lowestVariantPrice", () => {
  it("picks the cheapest variant's price", () => {
    expect(
      lowestVariantPrice([{ priceInPaisa: 300000 }, { priceInPaisa: 199900 }, { priceInPaisa: 250000 }]),
    ).toEqual({ priceInPaisa: 199900, compareAtPaisa: undefined });
  });

  it("carries the cheapest variant's compare-at when it's a real discount", () => {
    expect(
      lowestVariantPrice([{ priceInPaisa: 199900, compareAtPaisa: 259900 }]),
    ).toEqual({ priceInPaisa: 199900, compareAtPaisa: 259900 });
  });

  it("ignores a compare-at that isn't higher than the price", () => {
    expect(lowestVariantPrice([{ priceInPaisa: 199900, compareAtPaisa: 199900 }])).toEqual({
      priceInPaisa: 199900,
      compareAtPaisa: undefined,
    });
  });

  it("handles an empty variant list", () => {
    expect(lowestVariantPrice([])).toEqual({ priceInPaisa: 0 });
  });
});
