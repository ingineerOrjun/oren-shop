import { productRepository } from "@/features/catalog";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/server/db";

import type { SearchResult, Suggestions } from "../types";

/**
 * Search repository — Postgres full-text (weighted tsvector) with pg_trgm
 * typo tolerance (ADR-0005). All queries are parameterized via Prisma.sql
 * (injection-safe). Ranking happens here; product mapping is delegated to the
 * catalog repository (single source of truth for ProductListItem).
 */

// Weighted document: title (A) + description (B).
const TSV = Prisma.sql`(setweight(to_tsvector('simple', coalesce(p.title,'')), 'A') || setweight(to_tsvector('simple', coalesce(p.description,'')), 'B'))`;

// word_similarity finds the best-matching word/extent in the title (good for
// typos + as-you-type prefixes), unlike whole-string similarity on long titles.
const WORD_SIM_THRESHOLD = 0.45;

function matchClause(query: string) {
  return Prisma.sql`p.status = 'ACTIVE' AND p."deletedAt" IS NULL AND (
    ${TSV} @@ websearch_to_tsquery('simple', ${query})
    OR p.title ILIKE '%' || ${query} || '%'
    OR word_similarity(${query}, p.title) > ${WORD_SIM_THRESHOLD}
  )`;
}

async function rankedIds(query: string, limit: number, offset: number): Promise<string[]> {
  const rows = await db.$queryRaw<{ id: string }[]>`
    SELECT p.id
    FROM "Product" p
    WHERE ${matchClause(query)}
    ORDER BY
      ts_rank(${TSV}, websearch_to_tsquery('simple', ${query})) DESC,
      word_similarity(${query}, p.title) DESC,
      p."publishedAt" DESC
    LIMIT ${limit} OFFSET ${offset}
  `;
  return rows.map((r) => r.id);
}

export const searchRepository = {
  /** Full search results (paginated, relevance-ranked). */
  async search(
    query: string,
    { page = 1, perPage = 24 }: { page?: number; perPage?: number } = {},
  ): Promise<SearchResult> {
    const q = query.trim();
    if (!q) return { items: [], total: 0, page, perPage, query: q };

    const [ids, countRows] = await Promise.all([
      rankedIds(q, perPage, (page - 1) * perPage),
      db.$queryRaw<{ count: number }[]>`SELECT count(*)::int AS count FROM "Product" p WHERE ${matchClause(q)}`,
    ]);

    const items = await productRepository.listByIds(ids);
    return { items, total: countRows[0]?.count ?? 0, page, perPage, query: q };
  },

  /** Lightweight instant suggestions: top products + matching categories. */
  async suggest(query: string, limit = 5): Promise<Suggestions> {
    const q = query.trim();
    if (q.length < 2) return { query: q, products: [], categories: [] };

    const [ids, categories] = await Promise.all([
      rankedIds(q, limit, 0),
      db.$queryRaw<{ slug: string; name: string }[]>`
        SELECT slug, name FROM "Category"
        WHERE "deletedAt" IS NULL AND (name ILIKE '%' || ${q} || '%' OR word_similarity(${q}, name) > ${WORD_SIM_THRESHOLD})
        ORDER BY word_similarity(${q}, name) DESC
        LIMIT 3
      `,
    ]);

    const products = await productRepository.listByIds(ids);
    return {
      query: q,
      products: products.map((p) => ({
        slug: p.slug,
        title: p.title,
        imageUrl: p.imageUrl,
        priceInPaisa: p.priceInPaisa,
      })),
      categories,
    };
  },
};
