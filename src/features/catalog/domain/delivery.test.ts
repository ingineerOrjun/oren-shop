import { describe, expect, it } from "vitest";

import { estimateDelivery } from "./delivery";

describe("estimateDelivery", () => {
  it("is fastest inside the Kathmandu Valley (case-insensitive)", () => {
    expect(estimateDelivery("Kathmandu")).toEqual({ minDays: 2, maxDays: 4, label: "Delivery in 2–4 days" });
    expect(estimateDelivery("lalitpur").minDays).toBe(2);
    expect(estimateDelivery("BHAKTAPUR").maxDays).toBe(4);
  });

  it("is slower for other districts", () => {
    expect(estimateDelivery("Pokhara")).toEqual({ minDays: 3, maxDays: 7, label: "Delivery in 3–7 days" });
  });

  it("defaults to the slower estimate when district is unknown", () => {
    expect(estimateDelivery()).toEqual({ minDays: 3, maxDays: 7, label: "Delivery in 3–7 days" });
  });
});
