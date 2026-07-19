import { db } from "@/server/db";

import type { CategoryNode } from "../domain/types";
import { toCategoryNode } from "./mappers";

/**
 * Category repository — reads the category taxonomy from Prisma, returns domain
 * `CategoryNode`s. The only catalog reader of categories.
 */

const NODE_SELECT = {
  id: true,
  slug: true,
  name: true,
  description: true,
  imageUrl: true,
  parentId: true,
} as const;

const notDeleted = { deletedAt: null } as const;

export const categoryRepository = {
  /** Root categories with their immediate children, ordered by position. */
  async getTree(): Promise<CategoryNode[]> {
    const rows = await db.category.findMany({
      where: { ...notDeleted, parentId: null },
      orderBy: { position: "asc" },
      select: {
        ...NODE_SELECT,
        children: { where: notDeleted, orderBy: { position: "asc" }, select: NODE_SELECT },
      },
    });
    return rows.map(toCategoryNode);
  },

  /** A single category by slug (with children), or null. */
  async getBySlug(slug: string): Promise<CategoryNode | null> {
    const row = await db.category.findFirst({
      where: { slug, ...notDeleted },
      select: {
        ...NODE_SELECT,
        children: { where: notDeleted, orderBy: { position: "asc" }, select: NODE_SELECT },
      },
    });
    return row ? toCategoryNode(row) : null;
  },
};
