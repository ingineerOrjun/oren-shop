import { unstable_cache } from "next/cache";

import type { CacheTag } from "../constants";

/**
 * cachedQuery — wrap a public, read-only data function in Next's persistent
 * data cache. The single sanctioned caching primitive (no duplicated cache
 * logic across repositories).
 *
 * - Deduplicates identical calls within a request (e.g. a page + its
 *   `generateMetadata` both fetching the same product → one DB query).
 * - Persists across requests until `revalidate` elapses or a `tag` is
 *   invalidated via `revalidateTag`.
 * - Function arguments are part of the cache key automatically.
 *
 * ⚠️ Only for PUBLIC data. Never wrap user-specific reads (cart, account).
 */
export function cachedQuery<Args extends unknown[], Result>(
  fn: (...args: Args) => Promise<Result>,
  keyParts: string[],
  options: { revalidate: number; tags: CacheTag[] },
): (...args: Args) => Promise<Result> {
  return unstable_cache(fn, keyParts, {
    revalidate: options.revalidate,
    tags: options.tags,
  });
}
