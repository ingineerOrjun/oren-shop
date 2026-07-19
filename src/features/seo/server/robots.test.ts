import { describe, expect, it } from "vitest";

import { buildRobots } from "./robots";

describe("buildRobots", () => {
  const robots = buildRobots();

  it("allows crawling and disallows private/functional routes", () => {
    const rule = Array.isArray(robots.rules) ? robots.rules[0] : robots.rules;
    expect(rule?.allow).toBe("/");
    expect(rule?.disallow).toEqual(expect.arrayContaining(["/search", "/cart", "/checkout", "/account", "/api/"]));
  });

  it("references the sitemap", () => {
    expect(robots.sitemap).toMatch(/\/sitemap\.xml$/);
  });
});
