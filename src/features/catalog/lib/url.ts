import type { ProductSort } from "../validation/schemas";

/**
 * Catalog URL state — the single place PLP filters are serialized to / parsed
 * from the query string, so filters are shareable, SSR-able, and back-button
 * safe. Prices in the URL are in **rupees** (human-friendly); converted to paisa
 * at the repository boundary.
 */
export interface CatalogFilterState {
  sort: ProductSort;
  page: number;
  brands: string[];
  minPriceRupees?: number;
  maxPriceRupees?: number;
  inStockOnly: boolean;
}

const SORTS: ProductSort[] = ["newest", "relevance", "price_asc", "price_desc", "rating"];

function firstString(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

function toPositiveInt(v: string | undefined): number | undefined {
  if (v == null) return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : undefined;
}

/** Parse Next.js `searchParams` into a normalized filter state (defaults applied). */
export function parseCatalogParams(
  sp: Record<string, string | string[] | undefined>,
): CatalogFilterState {
  const sortRaw = firstString(sp.sort) as ProductSort | undefined;
  const brandRaw = firstString(sp.brand);
  return {
    sort: sortRaw && SORTS.includes(sortRaw) ? sortRaw : "newest",
    page: Math.max(1, toPositiveInt(firstString(sp.page)) ?? 1),
    brands: brandRaw ? brandRaw.split(",").filter(Boolean) : [],
    minPriceRupees: toPositiveInt(firstString(sp.minPrice)),
    maxPriceRupees: toPositiveInt(firstString(sp.maxPrice)),
    inStockOnly: firstString(sp.inStock) === "1",
  };
}

/** Build an href for `basePath` with the given filter state (omits defaults). */
export function buildCatalogHref(basePath: string, state: CatalogFilterState): string {
  const q = new URLSearchParams();
  if (state.sort !== "newest") q.set("sort", state.sort);
  if (state.brands.length) q.set("brand", state.brands.join(","));
  if (state.minPriceRupees != null) q.set("minPrice", String(state.minPriceRupees));
  if (state.maxPriceRupees != null) q.set("maxPrice", String(state.maxPriceRupees));
  if (state.inStockOnly) q.set("inStock", "1");
  if (state.page > 1) q.set("page", String(state.page));
  const qs = q.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/** True when any narrowing filter is active (for "clear all" visibility). */
export function hasActiveFilters(state: CatalogFilterState): boolean {
  return (
    state.brands.length > 0 ||
    state.minPriceRupees != null ||
    state.maxPriceRupees != null ||
    state.inStockOnly
  );
}
