import { describe, expect, it } from "vitest";

import { searchParamsSchema, suggestParamsSchema } from "./schemas";

describe("searchParamsSchema", () => {
  it("trims the query and defaults the page", () => {
    expect(searchParamsSchema.parse({ q: "  earbuds  " })).toEqual({ q: "earbuds", page: 1 });
  });

  it("coerces a valid page and falls back on garbage", () => {
    expect(searchParamsSchema.parse({ q: "x", page: "3" }).page).toBe(3);
    expect(searchParamsSchema.parse({ q: "x", page: "abc" }).page).toBe(1);
  });

  it("caps overly long queries", () => {
    const long = "a".repeat(200);
    expect(() => searchParamsSchema.parse({ q: long })).toThrow();
  });

  it("defaults an empty query", () => {
    expect(suggestParamsSchema.parse({}).q).toBe("");
  });
});
