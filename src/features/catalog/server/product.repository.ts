import { CACHE_TAGS, cachedQuery, REVALIDATE } from "@/features/performance";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/server/db";

import type { ProductDetail, ProductListItem } from "../domain/types";
import type { CatalogFacets, ProductListParams, ProductListResult } from "../types";
import type { ProductSort } from "../validation/schemas";
import { toProductDetail, toProductListItem } from "./mappers";

/**
 * Product repository — the ONLY place catalog reads products from Prisma.
 * Returns domain types (never Prisma models). Server Actions / routes call these.
 * Listing sorts/filters on denormalized Product fields (min price, in-stock) —
 * no variant loading (TD-011 resolved).
 */

const LIST_SELECT = {
  id: true,
  slug: true,
  title: true,
  brand: { select: { name: true } },
  category: { select: { slug: true } },
  images: { orderBy: { position: "asc" }, take: 1, select: { url: true, alt: true } },
  minPriceInPaisa: true,
  minCompareAtPaisa: true,
  inStock: true,
} as const;

const DETAIL_SELECT = {
  id: true,
  slug: true,
  title: true,
  description: true,
  brand: { select: { id: true, slug: true, name: true, logoUrl: true } },
  category: { select: { id: true, slug: true, name: true } },
  images: { orderBy: { position: "asc" }, select: { url: true, alt: true } },
  options: {
    orderBy: { position: "asc" },
    select: { name: true, values: { orderBy: { position: "asc" }, select: { value: true } } },
  },
  variants: {
    where: { deletedAt: null },
    select: {
      id: true,
      sku: true,
      priceInPaisa: true,
      compareAtPriceInPaisa: true,
      stockOnHand: true,
      stockReserved: true,
      optionValues: {
        select: { optionValue: { select: { value: true, option: { select: { name: true } } } } },
      },
    },
  },
} as const;

const ACTIVE = { status: "ACTIVE", deletedAt: null } as const;

function orderFor(sort: ProductSort): Prisma.ProductOrderByWithRelationInput {
  switch (sort) {
    case "price_asc":
      return { minPriceInPaisa: { sort: "asc", nulls: "last" } };
    case "price_desc":
      return { minPriceInPaisa: { sort: "desc", nulls: "last" } };
    case "newest":
    case "relevance":
    case "rating": // rating denormalization lands with reviews (M5); newest for now
    default:
      return { publishedAt: "desc" };
  }
}

function buildWhere(params: ProductListParams) {
  const { categoryIds, brandSlugs, minPriceInPaisa, maxPriceInPaisa, inStockOnly } = params;
  return {
    ...ACTIVE,
    ...(categoryIds ? { categoryId: { in: categoryIds } } : {}),
    ...(brandSlugs && brandSlugs.length ? { brand: { slug: { in: brandSlugs } } } : {}),
    ...(inStockOnly ? { inStock: true } : {}),
    ...(minPriceInPaisa != null || maxPriceInPaisa != null
      ? { minPriceInPaisa: { gte: minPriceInPaisa, lte: maxPriceInPaisa } }
      : {}),
  };
}

// ── Raw query implementations (module-level → no `this`) ─────────────────────
async function getBySlugImpl(slug: string): Promise<ProductDetail | null> {
  const row = await db.product.findFirst({ where: { slug, ...ACTIVE }, select: DETAIL_SELECT });
  return row ? toProductDetail(row) : null;
}

async function listImpl(params: ProductListParams = {}): Promise<ProductListResult> {
  const { sort = "newest", page = 1, perPage = 24 } = params;
  const where = buildWhere(params);
  const [rows, total] = await Promise.all([
    db.product.findMany({
      where,
      select: LIST_SELECT,
      orderBy: orderFor(sort),
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    db.product.count({ where }),
  ]);
  return { items: rows.map(toProductListItem), total, page, perPage };
}

async function listRelatedImpl(
  categoryId: string,
  excludeProductId: string,
  limit = 6,
): Promise<ProductListItem[]> {
  const rows = await db.product.findMany({
    where: { ...ACTIVE, categoryId, id: { not: excludeProductId } },
    select: LIST_SELECT,
    orderBy: { publishedAt: "desc" },
    take: limit,
  });
  return rows.map(toProductListItem);
}

async function getFacetsImpl(categoryIds?: string[]): Promise<CatalogFacets> {
  const where = { ...ACTIVE, ...(categoryIds ? { categoryId: { in: categoryIds } } : {}) };

  const [brandGroups, priceAgg] = await Promise.all([
    db.product.groupBy({ by: ["brandId"], where, _count: { _all: true } }),
    db.product.aggregate({ where, _min: { minPriceInPaisa: true }, _max: { minPriceInPaisa: true } }),
  ]);

  const brandIds = brandGroups.map((g) => g.brandId).filter((id): id is string => id != null);
  const brands = await db.brand.findMany({
    where: { id: { in: brandIds } },
    select: { id: true, slug: true, name: true },
  });
  const countById = new Map(brandGroups.map((g) => [g.brandId, g._count._all]));

  return {
    brands: brands
      .map((b) => ({ slug: b.slug, name: b.name, count: countById.get(b.id) ?? 0 }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    priceMinPaisa: priceAgg._min.minPriceInPaisa ?? 0,
    priceMaxPaisa: priceAgg._max.minPriceInPaisa ?? 0,
  };
}

// ── Cached public reads (dedupe within a request + persist across requests) ──
const cachedList = cachedQuery(listImpl, ["catalog:product:list"], {
  revalidate: REVALIDATE.catalogList,
  tags: [CACHE_TAGS.products],
});
const cachedGetBySlug = cachedQuery(getBySlugImpl, ["catalog:product:getBySlug"], {
  revalidate: REVALIDATE.product,
  tags: [CACHE_TAGS.products],
});
const cachedListRelated = cachedQuery(listRelatedImpl, ["catalog:product:listRelated"], {
  revalidate: REVALIDATE.catalogList,
  tags: [CACHE_TAGS.products],
});
const cachedGetFacets = cachedQuery(getFacetsImpl, ["catalog:product:getFacets"], {
  revalidate: REVALIDATE.catalogList,
  tags: [CACHE_TAGS.products],
});

export const productRepository = {
  /** Published product by slug, or null. (Cached; dedupes page + generateMetadata.) */
  getBySlug: cachedGetBySlug,

  /** Faceted, sorted, paginated product listing — the PLP query. (Cached per params.) */
  list: cachedList,

  /** Newest published products across the catalog (home strips, etc.). */
  listNewest: (opts: { page?: number; perPage?: number } = {}): Promise<ProductListResult> =>
    cachedList({ ...opts, sort: "newest" }),

  /**
   * Fetch products by id as ProductListItems, preserving the given order.
   * Used by search (which ranks ids). Uncached — id sets vary per query and the
   * `id IN` lookup is a single indexed query.
   */
  async listByIds(ids: string[]): Promise<ProductListItem[]> {
    if (ids.length === 0) return [];
    const rows = await db.product.findMany({ where: { id: { in: ids }, ...ACTIVE }, select: LIST_SELECT });
    const byId = new Map(rows.map((r) => [r.id, toProductListItem(r)]));
    return ids.map((id) => byId.get(id)).filter((x): x is ProductListItem => x != null);
  },

  /** All active product slugs + last-modified, for the sitemap. (Route-level revalidate.) */
  async listSlugsForSitemap(): Promise<{ slug: string; updatedAt: Date }[]> {
    return db.product.findMany({
      where: ACTIVE,
      select: { slug: true, updatedAt: true },
      orderBy: { publishedAt: "desc" },
    });
  },

  /** Related products in the same category, excluding the current one. (Cached.) */
  listRelated: cachedListRelated,

  /**
   * Facets for a category scope: available brands (with counts) and the price
   * range. Computed over the category scope only so users can widen. (Cached.)
   */
  getFacets: cachedGetFacets,
};
