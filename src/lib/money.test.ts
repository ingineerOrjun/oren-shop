import { describe, expect, it } from "vitest";

import { discountPercent, formatNPR, paisaToRupees, rupeesToPaisa } from "./money";

describe("formatNPR", () => {
  it("formats whole rupees without decimals", () => {
    expect(formatNPR(129900)).toBe("Rs 1,299");
  });

  it("shows decimals only when there is a paisa remainder (auto)", () => {
    expect(formatNPR(129950)).toBe("Rs 1,299.50");
  });

  it("uses South-Asian lakh grouping", () => {
    expect(formatNPR(12345600)).toBe("Rs 1,23,456");
  });

  it("handles negatives", () => {
    expect(formatNPR(-5000)).toBe("-Rs 50");
  });

  it("respects decimals=always and never", () => {
    expect(formatNPR(129900, { decimals: "always" })).toBe("Rs 1,299.00");
    expect(formatNPR(129950, { decimals: "never" })).toBe("Rs 1,300");
  });

  it("supports showPlus and custom symbol", () => {
    expect(formatNPR(5000, { showPlus: true })).toBe("+Rs 50");
    expect(formatNPR(5000, { symbol: "रू" })).toBe("रू 50");
  });

  it("is resilient to non-finite input", () => {
    expect(formatNPR(Number.NaN)).toBe("Rs 0");
  });
});

describe("paisa/rupee conversion", () => {
  it("round-trips", () => {
    expect(paisaToRupees(129900)).toBe(1299);
    expect(rupeesToPaisa(1299)).toBe(129900);
    expect(rupeesToPaisa(12.995)).toBe(1300);
  });
});

describe("discountPercent", () => {
  it("computes a rounded percent off", () => {
    expect(discountPercent(200000, 150000)).toBe(25);
  });

  it("returns 0 when there is no discount or invalid input", () => {
    expect(discountPercent(150000, 150000)).toBe(0);
    expect(discountPercent(100000, 120000)).toBe(0);
    expect(discountPercent(0, 100)).toBe(0);
  });
});
