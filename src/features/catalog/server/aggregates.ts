import { db } from "@/server/db";

import { computeProductAggregates } from "../domain/aggregates";

/**
 * Recompute and persist a product's denormalized aggregates (min price, stock)
 * from its live variants. Call after any variant price/stock change (M2 will
 * invoke this from inventory/pricing mutations). Reuses the pure domain function.
 */
export async function recomputeProductAggregates(productId: string): Promise<void> {
  const variants = await db.productVariant.findMany({
    where: { productId, deletedAt: null },
    select: {
      priceInPaisa: true,
      compareAtPriceInPaisa: true,
      stockOnHand: true,
      stockReserved: true,
    },
  });

  const aggregates = computeProductAggregates(
    variants.map((v) => ({
      priceInPaisa: v.priceInPaisa,
      compareAtPaisa: v.compareAtPriceInPaisa ?? undefined,
      stockOnHand: v.stockOnHand,
      stockReserved: v.stockReserved,
    })),
  );

  await db.product.update({ where: { id: productId }, data: aggregates });
}
