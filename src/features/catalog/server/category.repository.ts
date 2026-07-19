import { CACHE_TAGS, cachedQuery, REVALIDATE } from "@/features/performance";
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

/** Category resolved for a PLP: the node, its breadcrumb trail, subtree, children. */
export interface ResolvedCategory {
  node: CategoryNode;
  /** Root → this category, for breadcrumbs. */
  ancestry: { slug: string; name: string }[];
  /** This category + all descendants — for "products in this category (or under it)". */
  descendantIds: string[];
  children: CategoryNode[];
}

async function getTreeImpl(): Promise<CategoryNode[]> {
  const rows = await db.category.findMany({
    where: { ...notDeleted, parentId: null },
    orderBy: { position: "asc" },
    select: {
      ...NODE_SELECT,
      children: { where: notDeleted, orderBy: { position: "asc" }, select: NODE_SELECT },
    },
  });
  return rows.map(toCategoryNode);
}

const cachedGetTree = cachedQuery(getTreeImpl, ["catalog:category:getTree"], {
  revalidate: REVALIDATE.category,
  tags: [CACHE_TAGS.categories],
});

async function resolveImpl(slug: string): Promise<ResolvedCategory | null> {
  const all = await db.category.findMany({
    where: notDeleted,
    orderBy: { position: "asc" },
    select: { ...NODE_SELECT, position: true },
  });

  const byId = new Map(all.map((c) => [c.id, c]));
  const target = all.find((c) => c.slug === slug);
  if (!target) return null;

  // Ancestry (root → target)
  const ancestry: { slug: string; name: string }[] = [];
  let cursor: (typeof all)[number] | undefined = target;
  while (cursor) {
    ancestry.unshift({ slug: cursor.slug, name: cursor.name });
    cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
  }

  // Descendants (BFS)
  const childrenByParent = new Map<string, typeof all>();
  for (const c of all) {
    if (c.parentId) {
      const list = childrenByParent.get(c.parentId) ?? [];
      list.push(c);
      childrenByParent.set(c.parentId, list);
    }
  }
  const descendantIds: string[] = [];
  const stack = [target.id];
  while (stack.length) {
    const id = stack.pop()!;
    descendantIds.push(id);
    for (const child of childrenByParent.get(id) ?? []) stack.push(child.id);
  }

  return {
    node: toCategoryNode(target),
    ancestry,
    descendantIds,
    children: (childrenByParent.get(target.id) ?? []).map(toCategoryNode),
  };
}

const cachedResolve = cachedQuery(resolveImpl, ["catalog:category:resolve"], {
  revalidate: REVALIDATE.category,
  tags: [CACHE_TAGS.categories],
});

export const categoryRepository = {
  /** Root categories with their immediate children, ordered by position. (Cached.) */
  getTree: cachedGetTree,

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

  /**
   * All categories as full URL paths (e.g. "electronics/audio") + last-modified,
   * for the sitemap. Paths are built from the flat list (handles nesting).
   */
  async listSitemapEntries(): Promise<{ path: string; updatedAt: Date }[]> {
    const all = await db.category.findMany({
      where: notDeleted,
      select: { id: true, slug: true, parentId: true, updatedAt: true },
    });
    const byId = new Map(all.map((c) => [c.id, c]));
    const pathOf = (c: (typeof all)[number]): string => {
      const segments: string[] = [];
      let cursor: (typeof all)[number] | undefined = c;
      while (cursor) {
        segments.unshift(cursor.slug);
        cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
      }
      return segments.join("/");
    };
    return all.map((c) => ({ path: pathOf(c), updatedAt: c.updatedAt }));
  },

  /**
   * Resolve a category slug into everything a PLP needs (breadcrumb, subtree ids,
   * children) in one pass. Returns null if the slug doesn't exist. (Cached;
   * dedupes the PLP page + its generateMetadata.)
   */
  resolve: cachedResolve,
};
