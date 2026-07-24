import { describe, expect, it } from "vitest";

import type { OrderStatus } from "@/domain/order";

import {
  canTransition,
  getBadge,
  getColor,
  getTimeline,
  InvalidTransitionError,
  isCancellable,
  isRefundable,
  isTerminal,
  nextStatuses,
  ORDER_TRANSITIONS,
  transition,
} from "./state-machine";

const ALL: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "refunded",
];

describe("ORDER_TRANSITIONS graph", () => {
  it("follows the happy path", () => {
    expect(canTransition("pending", "confirmed")).toBe(true);
    expect(canTransition("confirmed", "processing")).toBe(true);
    expect(canTransition("processing", "packed")).toBe(true);
    expect(canTransition("packed", "shipped")).toBe(true);
    expect(canTransition("shipped", "out_for_delivery")).toBe(true);
    expect(canTransition("out_for_delivery", "delivered")).toBe(true);
  });

  it("allows cancel only before shipping", () => {
    expect(isCancellable("pending")).toBe(true);
    expect(isCancellable("confirmed")).toBe(true);
    expect(isCancellable("processing")).toBe(true);
    expect(isCancellable("packed")).toBe(true);
    expect(isCancellable("shipped")).toBe(false);
    expect(isCancellable("out_for_delivery")).toBe(false);
    expect(isCancellable("delivered")).toBe(false);
  });

  it("allows refund only after delivery", () => {
    expect(isRefundable("delivered")).toBe(true);
    for (const s of ALL.filter((s) => s !== "delivered")) {
      expect(isRefundable(s)).toBe(false);
    }
  });

  it("marks cancelled and refunded terminal", () => {
    expect(isTerminal("cancelled")).toBe(true);
    expect(isTerminal("refunded")).toBe(true);
    expect(nextStatuses("cancelled")).toHaveLength(0);
    expect(nextStatuses("refunded")).toHaveLength(0);
  });

  it("never allows skipping a step or moving backwards", () => {
    expect(canTransition("pending", "shipped")).toBe(false); // skip
    expect(canTransition("processing", "confirmed")).toBe(false); // backwards
    expect(canTransition("delivered", "shipped")).toBe(false);
  });

  it("rejects no-op self transitions", () => {
    for (const s of ALL) expect(canTransition(s, s)).toBe(false);
  });

  it("only references valid statuses in the graph", () => {
    for (const s of ALL) {
      for (const to of ORDER_TRANSITIONS[s]) expect(ALL).toContain(to);
    }
  });
});

describe("transition()", () => {
  it("returns the new status on a legal change", () => {
    expect(transition("pending", "confirmed")).toBe("confirmed");
    expect(transition("packed", "cancelled")).toBe("cancelled");
  });

  it("throws InvalidTransitionError on an illegal change", () => {
    expect(() => transition("shipped", "cancelled")).toThrow(InvalidTransitionError);
    expect(() => transition("pending", "delivered")).toThrow(InvalidTransitionError);
    try {
      transition("delivered", "pending");
    } catch (e) {
      expect(e).toBeInstanceOf(InvalidTransitionError);
      expect((e as InvalidTransitionError).from).toBe("delivered");
      expect((e as InvalidTransitionError).to).toBe("pending");
    }
  });
});

describe("presentation helpers", () => {
  it("getBadge + getColor come from shared meta for every status", () => {
    for (const s of ALL) {
      expect(getBadge(s).label).toBeTruthy();
      expect(getBadge(s).tone).toBe(getColor(s));
    }
  });

  it("getTimeline builds a step per flow status", () => {
    const steps = getTimeline("shipped", { pending: "2026-07-19" });
    expect(steps.find((s) => s.status === "shipped")?.current).toBe(true);
    expect(steps.find((s) => s.status === "pending")?.timestamp).toBe("2026-07-19");
  });
});
