import { beforeEach, describe, expect, it } from "vitest";

import { addRecentSearch, clearRecentSearches, getRecentSearches } from "./recent";

describe("recent searches", () => {
  beforeEach(() => localStorage.clear());

  it("adds most-recent first and dedupes case-insensitively", () => {
    addRecentSearch("earbuds");
    addRecentSearch("kettle");
    addRecentSearch("Earbuds"); // dedupes "earbuds"
    expect(getRecentSearches()).toEqual(["Earbuds", "kettle"]);
  });

  it("ignores blank queries", () => {
    addRecentSearch("   ");
    expect(getRecentSearches()).toEqual([]);
  });

  it("caps the list", () => {
    for (let i = 0; i < 10; i++) addRecentSearch(`term-${i}`);
    expect(getRecentSearches().length).toBeLessThanOrEqual(6);
  });

  it("clears", () => {
    addRecentSearch("x");
    clearRecentSearches();
    expect(getRecentSearches()).toEqual([]);
  });
});
