import { describe, expect, it } from "vitest";

import { computeCouponDiscount, type Coupon } from "./coupon";

describe("computeCouponDiscount", () => {
  it("applies a percent discount", () => {
    const coupon: Coupon = { code: "SAVE20", type: "percent", value: 20 };
    expect(computeCouponDiscount(200000, coupon)).toBe(40000);
  });

  it("applies a fixed discount", () => {
    const coupon: Coupon = { code: "FLAT100", type: "fixed", value: 10000 };
    expect(computeCouponDiscount(200000, coupon)).toBe(10000);
  });

  it("respects a minimum subtotal", () => {
    const coupon: Coupon = { code: "MIN", type: "percent", value: 10, minSubtotalPaisa: 300000 };
    expect(computeCouponDiscount(200000, coupon)).toBe(0);
    expect(computeCouponDiscount(300000, coupon)).toBe(30000);
  });

  it("caps a percent discount at maxDiscountPaisa", () => {
    const coupon: Coupon = { code: "CAP", type: "percent", value: 50, maxDiscountPaisa: 50000 };
    expect(computeCouponDiscount(200000, coupon)).toBe(50000);
  });

  it("never exceeds the subtotal", () => {
    const coupon: Coupon = { code: "BIG", type: "fixed", value: 999999 };
    expect(computeCouponDiscount(100000, coupon)).toBe(100000);
  });

  it("returns 0 for an empty cart", () => {
    expect(computeCouponDiscount(0, { code: "X", type: "percent", value: 10 })).toBe(0);
  });
});
