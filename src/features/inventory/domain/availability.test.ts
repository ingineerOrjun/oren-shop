import { describe, expect, it } from "vitest";

import { availableStock, isInStock, isProductInStock, totalAvailable } from "./availability";

describe("availability", () => {
  it("available = on-hand minus reserved, never negative", () => {
    expect(availableStock({ stockOnHand: 10, stockReserved: 3 })).toBe(7);
    expect(availableStock({ stockOnHand: 2, stockReserved: 5 })).toBe(0);
  });

  it("isInStock reflects positive availability", () => {
    expect(isInStock({ stockOnHand: 1, stockReserved: 0 })).toBe(true);
    expect(isInStock({ stockOnHand: 1, stockReserved: 1 })).toBe(false);
  });

  it("a product is in stock if any variant is", () => {
    expect(
      isProductInStock([
        { stockOnHand: 0, stockReserved: 0 },
        { stockOnHand: 5, stockReserved: 2 },
      ]),
    ).toBe(true);
    expect(isProductInStock([{ stockOnHand: 0, stockReserved: 0 }])).toBe(false);
  });

  it("totalAvailable sums across variants", () => {
    expect(
      totalAvailable([
        { stockOnHand: 5, stockReserved: 1 },
        { stockOnHand: 3, stockReserved: 0 },
      ]),
    ).toBe(7);
  });
});
