import { describe, expect, it } from "vitest";

import { RENDER_POLICIES } from "./render-policy";

describe("render policy", () => {
  it("documents a reason for every route (no unexplained defaults)", () => {
    for (const p of RENDER_POLICIES) {
      expect(p.reason.length, p.route).toBeGreaterThan(20);
    }
  });

  it("ISR routes specify a revalidate window", () => {
    for (const p of RENDER_POLICIES.filter((x) => x.strategy === "isr")) {
      expect(p.revalidate, p.route).toBeGreaterThan(0);
    }
  });

  it("covers the core catalog routes", () => {
    const routes = RENDER_POLICIES.map((p) => p.route);
    for (const r of ["/", "/c/[...slug]", "/p/[slug]", "/search", "/sitemap.xml"]) {
      expect(routes).toContain(r);
    }
  });
});
