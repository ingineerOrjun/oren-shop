import { afterEach, describe, expect, it, vi } from "vitest";

import { setAnalyticsAdapter, track } from "./track";

afterEach(() => setAnalyticsAdapter(undefined));

describe("track", () => {
  it("dispatches the event name and properties to the adapter", () => {
    const capture = vi.fn();
    setAnalyticsAdapter({ capture });

    track({ name: "add_to_cart_clicked", product_id: "p1", quantity: 2, source: "pdp" });

    expect(capture).toHaveBeenCalledWith("add_to_cart_clicked", {
      product_id: "p1",
      quantity: 2,
      source: "pdp",
    });
  });

  it("falls back to a window buffer when no adapter is registered", () => {
    const w = window as unknown as { __OREN_ANALYTICS__?: unknown[] };
    delete w.__OREN_ANALYTICS__;

    track({ name: "zero_results", query_length: 5 });

    expect(w.__OREN_ANALYTICS__).toHaveLength(1);
    expect((w.__OREN_ANALYTICS__![0] as { name: string }).name).toBe("zero_results");
  });
});
