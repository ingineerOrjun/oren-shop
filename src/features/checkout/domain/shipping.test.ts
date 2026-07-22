import { describe, expect, it } from "vitest";

import { quoteShipping, SHIPPING_RATES } from "./shipping";

describe("quoteShipping", () => {
  it("charges the valley rate + fast ETA for valley districts", () => {
    const q = quoteShipping("Kathmandu");
    expect(q.zone).toBe("valley");
    expect(q.feePaisa).toBe(SHIPPING_RATES.valley);
    expect(q.minDays).toBe(2);
    expect(q.maxDays).toBe(4);
    expect(q.etaLabel).toMatch(/2–4/);
  });

  it("is case-insensitive on the district", () => {
    expect(quoteShipping("lalitpur").zone).toBe("valley");
    expect(quoteShipping("BHAKTAPUR").zone).toBe("valley");
  });

  it("charges the outside-valley rate + slower ETA elsewhere", () => {
    const q = quoteShipping("Kaski");
    expect(q.zone).toBe("outside_valley");
    expect(q.feePaisa).toBe(SHIPPING_RATES.outside_valley);
    expect(q.minDays).toBe(3);
    expect(q.maxDays).toBe(7);
  });

  it("treats an unknown district as outside the valley", () => {
    expect(quoteShipping("Somewhere").zone).toBe("outside_valley");
  });
});
