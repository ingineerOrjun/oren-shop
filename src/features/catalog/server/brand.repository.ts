import { db } from "@/server/db";

import type { Brand } from "../domain/types";
import { toBrand } from "./mappers";

/** Brand repository — reads brands from Prisma, returns domain `Brand`s. */
export const brandRepository = {
  /** All non-deleted brands, alphabetical. */
  async list(): Promise<Brand[]> {
    const rows = await db.brand.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
      select: { id: true, slug: true, name: true, logoUrl: true },
    });
    return rows.map(toBrand);
  },

  /** A brand by slug, or null. */
  async getBySlug(slug: string): Promise<Brand | null> {
    const row = await db.brand.findFirst({
      where: { slug, deletedAt: null },
      select: { id: true, slug: true, name: true, logoUrl: true },
    });
    return row ? toBrand(row) : null;
  },
};
