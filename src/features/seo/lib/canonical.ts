import type { Metadata } from "next";

/**
 * Canonical + indexation policy — the single place that decides how catalog
 * URLs are canonicalized and indexed (see docs/SEO_STRATEGY.md §5–6).
 *
 * Rules:
 * - Clean category / paginated pages → self-canonical, indexable (deep products
 *   stay discoverable; pagination is NOT collapsed to page 1).
 * - Faceted URLs (brand / price / sort) → canonical drops the facet params to
 *   the clean base, and the page is `noindex, follow` (prevents crawl bloat +
 *   duplicate content).
 */

export interface CategoryCanonicalInput {
  /** Clean category path, e.g. "/c/electronics/audio". */
  basePath: string;
  page: number;
  hasActiveFilters: boolean;
}

export function categoryCanonical({ basePath, page, hasActiveFilters }: CategoryCanonicalInput): {
  canonical: string;
  robots: Metadata["robots"];
} {
  // Canonical keeps pagination but never the facet params.
  const canonical = page > 1 ? `${basePath}?page=${page}` : basePath;
  const robots: Metadata["robots"] = hasActiveFilters
    ? { index: false, follow: true }
    : { index: true, follow: true };
  return { canonical, robots };
}
