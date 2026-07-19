import { describe, expect, it } from "vitest";

import type { ProductVariantView } from "./types";
import { defaultSelection, findVariant, isOptionValueAvailable } from "./variant";

const v = (
  id: string,
  options: [string, string][],
  inStock = true,
): ProductVariantView => ({
  id,
  sku: id,
  priceInPaisa: 1000,
  options: options.map(([name, value]) => ({ name, value })),
  inStock,
  availableStock: inStock ? 5 : 0,
});

const variants = [
  v("black-s", [["Color", "Black"], ["Size", "S"]]),
  v("black-m", [["Color", "Black"], ["Size", "M"]], false), // out of stock
  v("white-s", [["Color", "White"], ["Size", "S"]]),
  v("white-m", [["Color", "White"], ["Size", "M"]]),
];

describe("findVariant", () => {
  it("resolves an exact option match", () => {
    expect(findVariant(variants, { Color: "White", Size: "M" })?.id).toBe("white-m");
  });

  it("returns undefined for an incomplete/unmatched selection", () => {
    expect(findVariant(variants, { Color: "Black" })).toBeUndefined();
  });

  it("matches a no-option product's single variant", () => {
    const single = [v("default", [])];
    expect(findVariant(single, {})?.id).toBe("default");
  });
});

describe("isOptionValueAvailable", () => {
  it("is true when an in-stock variant exists for the combination", () => {
    expect(isOptionValueAvailable(variants, { Color: "White" }, "Size", "M")).toBe(true);
  });

  it("is false when the only matching variant is out of stock", () => {
    expect(isOptionValueAvailable(variants, { Color: "Black" }, "Size", "M")).toBe(false);
  });

  it("considers other selected options", () => {
    // Size M is available for White but not for Black (out of stock)
    expect(isOptionValueAvailable(variants, { Color: "Black" }, "Size", "M")).toBe(false);
    expect(isOptionValueAvailable(variants, { Color: "White" }, "Size", "M")).toBe(true);
  });
});

describe("defaultSelection", () => {
  it("uses the first variant's options", () => {
    expect(defaultSelection(variants)).toEqual({ Color: "Black", Size: "S" });
  });
});
