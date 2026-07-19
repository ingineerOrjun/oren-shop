import { db } from "@/server/db";

import type { ProductDetail, ProductListItem } from "../domain/types";
import { toProductDetail, toProductListItem } from "./mappers";

/**
 * Product repository — the ONLY place catalog reads products from Prisma.
 * Returns domain types (never Prisma models). Server Actions / routes call these.
 *
 * B1 supports detail + newest-first listing by category/brand. Faceted
 * filtering and price sorting are added in B2 (Category Pages).
 */

const LIST_SELECT = {
  id: true,
  slug: true,
  title: true,
  brand: { select: { name: true } },
  category: { select: { slug: true } },
  images: { orderBy: { position: "asc" }, take: 1, select: { url: true, alt: true } },
  variants: {
    where: { deletedAt: null },
    select: { priceInPaisa: true, compareAtPriceInPaisa: true, stockOnHand: true, stockReserved: true },
  },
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

export interface ProductListResult {
  items: ProductListItem[];
  total: number;
  page: number;
  perPage: number;
}

const ACTIVE = { status: "ACTIVE", deletedAt: null } as const;

export const productRepository = {
  /** Published product by slug, or null. */
  async getBySlug(slug: string): Promise<ProductDetail | null> {
    const row = await db.product.findFirst({
      where: { slug, ...ACTIVE },
      select: DETAIL_SELECT,
    });
    return row ? toProductDetail(row) : null;
  },

  /** Newest published products in a category (by slug), paginated. */
  async listByCategory(
    categorySlug: string,
    { page = 1, perPage = 24 }: { page?: number; perPage?: number } = {},
  ): Promise<ProductListResult> {
    const where = { ...ACTIVE, category: { slug: categorySlug } };
    const [rows, total] = await Promise.all([
      db.product.findMany({
        where,
        select: LIST_SELECT,
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      db.product.count({ where }),
    ]);
    return { items: rows.map(toProductListItem), total, page, perPage };
  },

  /** Newest published products across the whole catalog. */
  async listNewest({ page = 1, perPage = 24 }: { page?: number; perPage?: number } = {}): Promise<ProductListResult> {
    const [rows, total] = await Promise.all([
      db.product.findMany({
        where: ACTIVE,
        select: LIST_SELECT,
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      db.product.count({ where: ACTIVE }),
    ]);
    return { items: rows.map(toProductListItem), total, page, perPage };
  },
};
