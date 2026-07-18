import { describe, expect, it } from "vitest";

import { computeCartTotals, computeLineTotal, type CartLine } from "./cart";

const line = (over: Partial<CartLine> = {}): CartLine => ({
  id: "l1",
  productId: "p1",
  slug: "item",
  title: "Item",
  imageUrl: "x",
  unitPricePaisa: 100000, // Rs 1,000
  quantity: 1,
  ...over,
});

describe("computeLineTotal", () => {
  it("multiplies unit price by quantity", () => {
    expect(computeLineTotal(line({ unitPricePaisa: 100000, quantity: 3 }))).toBe(300000);
  });
});

describe("computeCartTotals", () => {
  it("sums subtotal and item count", () => {
    const totals = computeCartTotals([
      line({ unitPricePaisa: 100000, quantity: 2 }),
      line({ id: "l2", unitPricePaisa: 50000, quantity: 1 }),
    ]);
    expect(totals.itemCount).toBe(3);
    expect(totals.subtotalPaisa).toBe(250000);
    expect(totals.totalPaisa).toBe(250000);
  });

  it("applies a percent coupon before tax, then adds shipping", () => {
    const totals = computeCartTotals([line({ unitPricePaisa: 100000, quantity: 2 })], {
      coupon: { code: "SAVE10", type: "percent", value: 10 },
      shippingPaisa: 10000,
      taxRate: 0.13,
    });
    // subtotal 200000; discount 20000; taxable 180000; tax 23400; +shipping 10000
    expect(totals.subtotalPaisa).toBe(200000);
    expect(totals.discountPaisa).toBe(20000);
    expect(totals.taxPaisa).toBe(23400);
    expect(totals.shippingPaisa).toBe(10000);
    expect(totals.totalPaisa).toBe(213400);
  });

  it("defaults tax to 0 and shipping to 0 (COD-friendly)", () => {
    const totals = computeCartTotals([line({ unitPricePaisa: 129900, quantity: 1 })]);
    expect(totals.taxPaisa).toBe(0);
    expect(totals.shippingPaisa).toBe(0);
    expect(totals.totalPaisa).toBe(129900);
  });

  it("handles an empty cart", () => {
    const totals = computeCartTotals([]);
    expect(totals).toMatchObject({ itemCount: 0, subtotalPaisa: 0, totalPaisa: 0 });
  });
});
