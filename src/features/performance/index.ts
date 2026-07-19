/** Performance feature — caching + rendering-strategy policy (public API). */

export { REVALIDATE, CACHE_TAGS, type CacheTag } from "./constants";
export { cachedQuery } from "./lib/cache";
export {
  RENDER_POLICIES,
  type RoutePolicy,
  type RenderStrategy,
} from "./lib/render-policy";
