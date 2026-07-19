import { describe, expect, it } from "vitest";

import type { CartLine } from "@/domain/cart";

import {
  addLine,
  changeLineQuantity,
  countItems,
  mergeLines,
  removeLine,
  validateInventory,
  validateQuantity,
} from "./operations";

function line(overrides: Partial<CartLine> & Pick<CartLine, "variantId">): CartLine {
  return {
    id: overrides.variantId,
    productId: "p1",
    slug: "widget",
    title: "Widget",
    imageUrl: "/img.jpg",
    unitPricePaisa: 10000,
    quantity: 1,
    ...overrides,
  };
}

describe("validateQuantity", () => {
  it("clamps below min up to 1", () => {
    expect(validateQuantity(0)).toBe(1);
    expect(validateQuantity(-5)).toBe(1);
  });

  it("floors fractional quantities and treats non-finite input as the minimum", () => {
    expect(validateQuantity(2.9)).toBe(2);
    expect(validateQuantity(Number.NaN)).toBe(1);
    expect(validateQuantity(Number.POSITIVE_INFINITY, 10)).toBe(1);
  });

  it("caps at the hard max (99) with no stock limit", () => {
    expect(validateQuantity(1000)).toBe(99);
  });

  it("caps at stock when stock is the tighter bound", () => {
    expect(validateQuantity(50, 8)).toBe(8);
  });

  it("never returns below min even when stock is 0", () => {
    expect(validateQuantity(5, 0)).toBe(1);
  });
});

describe("countItems", () => {
  it("sums quantities across lines", () => {
    expect(countItems([line({ variantId: "a", quantity: 2 }), line({ variantId: "b", quantity: 3 })])).toBe(5);
    expect(countItems([])).toBe(0);
  });
});

describe("addLine", () => {
  it("appends a new variant", () => {
    const result = addLine([], line({ variantId: "a", quantity: 2 }));
    expect(result).toHaveLength(1);
    expect(result[0].quantity).toBe(2);
  });

  it("increments quantity for an existing variant (merge, stable position)", () => {
    const start = [line({ variantId: "a", quantity: 1 }), line({ variantId: "b", quantity: 1 })];
    const result = addLine(start, line({ variantId: "a", quantity: 2 }));
    expect(result).toHaveLength(2);
    expect(result[0].variantId).toBe("a");
    expect(result[0].quantity).toBe(3);
  });

  it("clamps the merged quantity to the line's stock cap", () => {
    const start = [line({ variantId: "a", quantity: 4, maxQuantity: 5 })];
    const result = addLine(start, line({ variantId: "a", quantity: 4, maxQuantity: 5 }));
    expect(result[0].quantity).toBe(5);
  });

  it("does not mutate the input array", () => {
    const start = [line({ variantId: "a", quantity: 1 })];
    const snapshot = structuredClone(start);
    addLine(start, line({ variantId: "a", quantity: 1 }));
    expect(start).toEqual(snapshot);
  });
});

describe("removeLine", () => {
  it("removes the matching variant and leaves others", () => {
    const start = [line({ variantId: "a" }), line({ variantId: "b" })];
    expect(removeLine(start, "a")).toEqual([expect.objectContaining({ variantId: "b" })]);
  });

  it("is a no-op for an absent variant", () => {
    const start = [line({ variantId: "a" })];
    expect(removeLine(start, "zzz")).toHaveLength(1);
  });
});

describe("changeLineQuantity", () => {
  it("sets an exact quantity", () => {
    const start = [line({ variantId: "a", quantity: 1, maxQuantity: 10 })];
    expect(changeLineQuantity(start, "a", 4)[0].quantity).toBe(4);
  });

  it("clamps to stock", () => {
    const start = [line({ variantId: "a", quantity: 1, maxQuantity: 3 })];
    expect(changeLineQuantity(start, "a", 9)[0].quantity).toBe(3);
  });

  it("removes the line when quantity drops below min", () => {
    const start = [line({ variantId: "a", quantity: 2 })];
    expect(changeLineQuantity(start, "a", 0)).toHaveLength(0);
  });
});

describe("mergeLines", () => {
  it("sums shared variants and appends guest-only lines", () => {
    const user = [line({ variantId: "a", quantity: 1, maxQuantity: 10 })];
    const guest = [line({ variantId: "a", quantity: 2 }), line({ variantId: "b", quantity: 1 })];
    const merged = mergeLines(user, guest);
    expect(merged).toHaveLength(2);
    expect(merged.find((l) => l.variantId === "a")?.quantity).toBe(3);
    expect(merged.find((l) => l.variantId === "b")?.quantity).toBe(1);
  });
});

describe("validateInventory", () => {
  it("keeps in-stock lines and refreshes their cap", () => {
    const lines = [line({ variantId: "a", quantity: 2, maxQuantity: 2 })];
    const result = validateInventory(lines, { a: 5 });
    expect(result.issues).toHaveLength(0);
    expect(result.lines[0].quantity).toBe(2);
    expect(result.lines[0].maxQuantity).toBe(5);
  });

  it("reduces a line that exceeds available stock and reports it", () => {
    const lines = [line({ variantId: "a", quantity: 9 })];
    const result = validateInventory(lines, { a: 3 });
    expect(result.lines[0].quantity).toBe(3);
    expect(result.lines[0].maxQuantity).toBe(3);
    expect(result.issues).toEqual([{ variantId: "a", type: "reduced", requested: 9, available: 3 }]);
  });

  it("removes an out-of-stock line and reports it", () => {
    const lines = [line({ variantId: "a", quantity: 2 }), line({ variantId: "b", quantity: 1 })];
    const result = validateInventory(lines, { a: 0, b: 4 });
    expect(result.lines.map((l) => l.variantId)).toEqual(["b"]);
    expect(result.issues).toEqual([{ variantId: "a", type: "removed", requested: 2, available: 0 }]);
  });

  it("treats a missing variant in the stock map as out of stock", () => {
    const lines = [line({ variantId: "gone", quantity: 1 })];
    const result = validateInventory(lines, {});
    expect(result.lines).toHaveLength(0);
    expect(result.issues[0].type).toBe("removed");
  });
});
