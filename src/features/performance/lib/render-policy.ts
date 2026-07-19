import { REVALIDATE } from "../constants";

/**
 * Rendering strategy per route — the documented, single source of truth so no
 * route uses a default without an explanation (Deliverable §3). Route segment
 * configs (`export const revalidate/dynamic`) must mirror this table.
 */

export type RenderStrategy = "static" | "isr" | "dynamic";

export interface RoutePolicy {
  route: string;
  strategy: RenderStrategy;
  revalidate?: number;
  reason: string;
}

export const RENDER_POLICIES: RoutePolicy[] = [
  {
    route: "/",
    strategy: "isr",
    revalidate: REVALIDATE.home,
    reason: "Home strips (new arrivals, categories) change occasionally; ISR = static speed with periodic freshness.",
  },
  {
    route: "/c/[...slug]",
    strategy: "dynamic",
    reason: "Renders from filter/sort/page searchParams (can't be statically enumerated); underlying data is cached via cachedQuery so the render is cheap.",
  },
  {
    route: "/p/[slug]",
    strategy: "dynamic",
    reason: "Product data is cached (cachedQuery, 1h); the SSR render is cheap and always fresh on revalidation. Per-slug ISR is a future option once traffic patterns are known.",
  },
  {
    route: "/search",
    strategy: "dynamic",
    reason: "Fully query-dependent and noindex; the suggest API is HTTP-cached (SWR) instead.",
  },
  {
    route: "/sitemap.xml",
    strategy: "dynamic",
    revalidate: REVALIDATE.sitemap,
    reason: "Built from DB repositories; force-dynamic so production/CI builds never depend on DB reachability. Regenerated hourly.",
  },
  {
    route: "/robots.txt",
    strategy: "static",
    reason: "Pure config with no data dependency — prerendered at build.",
  },
];
