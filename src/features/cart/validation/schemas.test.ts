import { describe, expect, it } from "vitest";

import { addItemSchema, removeItemSchema, updateItemSchema } from "./schemas";

const VID = "cmrrcounv001hswv6i5l47pdg";

describe("addItemSchema", () => {
  it("accepts a valid variant id + positive quantity", () => {
    expect(addItemSchema.safeParse({ variantId: VID, quantity: 2 }).success).toBe(true);
  });

  it("rejects zero and negative quantities", () => {
    expect(addItemSchema.safeParse({ variantId: VID, quantity: 0 }).success).toBe(false);
    expect(addItemSchema.safeParse({ variantId: VID, quantity: -1 }).success).toBe(false);
  });

  it("rejects non-integer and out-of-range quantities", () => {
    expect(addItemSchema.safeParse({ variantId: VID, quantity: 1.5 }).success).toBe(false);
    expect(addItemSchema.safeParse({ variantId: VID, quantity: 100 }).success).toBe(false);
  });

  it("rejects malformed / injection-shaped ids", () => {
    expect(addItemSchema.safeParse({ variantId: "", quantity: 1 }).success).toBe(false);
    expect(addItemSchema.safeParse({ variantId: "'; DROP TABLE", quantity: 1 }).success).toBe(false);
    expect(addItemSchema.safeParse({ variantId: "a".repeat(100), quantity: 1 }).success).toBe(false);
  });

  it("rejects a missing quantity", () => {
    expect(addItemSchema.safeParse({ variantId: VID }).success).toBe(false);
  });
});

describe("updateItemSchema", () => {
  it("accepts 0 (removal signal)", () => {
    expect(updateItemSchema.safeParse({ variantId: VID, quantity: 0 }).success).toBe(true);
  });

  it("rejects negatives and over-max", () => {
    expect(updateItemSchema.safeParse({ variantId: VID, quantity: -2 }).success).toBe(false);
    expect(updateItemSchema.safeParse({ variantId: VID, quantity: 999 }).success).toBe(false);
  });
});

describe("removeItemSchema", () => {
  it("requires a valid variant id", () => {
    expect(removeItemSchema.safeParse({ variantId: VID }).success).toBe(true);
    expect(removeItemSchema.safeParse({ variantId: "" }).success).toBe(false);
  });
});
