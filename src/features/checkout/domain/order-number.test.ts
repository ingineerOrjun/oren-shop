import { describe, expect, it } from "vitest";

import { formatOrderNumber } from "./order-number";

describe("formatOrderNumber", () => {
  it("formats as ORN-<year>-<UPPER token>", () => {
    expect(formatOrderNumber(2026, "a3f9c1")).toBe("ORN-2026-A3F9C1");
  });

  it("uppercases the token", () => {
    expect(formatOrderNumber(2027, "abcdef")).toBe("ORN-2027-ABCDEF");
  });
});
