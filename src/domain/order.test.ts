import { describe, expect, it } from "vitest";

import { buildOrderTimeline, ORDER_FLOW, ORDER_STATUS_META } from "./order";

describe("buildOrderTimeline", () => {
  it("marks steps before current complete and the current step active", () => {
    const steps = buildOrderTimeline("processing");
    expect(steps).toHaveLength(ORDER_FLOW.length);
    const byStatus = Object.fromEntries(steps.map((s) => [s.status, s]));
    expect(byStatus.pending.complete).toBe(true);
    expect(byStatus.confirmed.complete).toBe(true);
    expect(byStatus.processing.current).toBe(true);
    expect(byStatus.processing.complete).toBe(false);
    expect(byStatus.delivered.complete).toBe(false);
  });

  it("completes the whole flow when delivered", () => {
    const steps = buildOrderTimeline("delivered");
    expect(steps.find((s) => s.status === "delivered")?.current).toBe(true);
    // pending..out_for_delivery complete (6 of the 7-step flow)
    expect(steps.filter((s) => s.complete)).toHaveLength(ORDER_FLOW.length - 1);
  });

  it("appends a terminal step for cancelled orders", () => {
    const steps = buildOrderTimeline("cancelled", { pending: "t1", confirmed: "t2" });
    const last = steps[steps.length - 1];
    expect(last.status).toBe("cancelled");
    expect(last.current).toBe(true);
    // Only steps with timestamps count as reached.
    expect(steps.find((s) => s.status === "pending")?.complete).toBe(true);
    expect(steps.find((s) => s.status === "shipped")?.complete).toBe(false);
  });

  it("attaches timestamps when provided", () => {
    const steps = buildOrderTimeline("shipped", { pending: "2026-07-19T10:00:00Z" });
    expect(steps.find((s) => s.status === "pending")?.timestamp).toBe("2026-07-19T10:00:00Z");
  });
});

describe("ORDER_STATUS_META", () => {
  it("has a label and tone for every status", () => {
    for (const status of [...ORDER_FLOW, "cancelled", "refunded"] as const) {
      expect(ORDER_STATUS_META[status].label).toBeTruthy();
      expect(ORDER_STATUS_META[status].tone).toBeTruthy();
    }
  });
});
