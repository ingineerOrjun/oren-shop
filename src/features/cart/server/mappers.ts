/**
 * Cart mappers — Prisma `CartItem` (+ its variant/product/images) → the domain
 * `CartLine` the UI depends on. This is the ONLY place the cart's Prisma shape
 * meets the domain shape. Money comes straight from the live variant price
 * (never from the client, never stored on the line) and the quantity cap comes
 * from live availability, so a mapped line is always safe to price and render.
 */

import type { CartLine } from "@/domain/cart";
import { availableStock } from "@/features/inventory";

/** Placeholder used only if a product somehow has no image row. */
const FALLBACK_IMAGE = "/placeholder-product.svg";

/** The exact Prisma selection the mappers require. Repository queries use this. */
export const CART_ITEM_SELECT = {
  id: true,
  quantity: true,
  variant: {
    select: {
      id: true,
      priceInPaisa: true,
      stockOnHand: true,
      stockReserved: true,
      deletedAt: true,
      optionValues: {
        select: { optionValue: { select: { value: true, option: { select: { name: true, position: true } } } } },
      },
      product: {
        select: {
          id: true,
          slug: true,
          title: true,
          status: true,
          deletedAt: true,
          images: { orderBy: { position: "asc" }, take: 1, select: { url: true, alt: true } },
        },
      },
      images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
    },
  },
} as const;

/** Shape the mapper consumes — structurally what {@link CART_ITEM_SELECT} returns. */
export interface CartItemRow {
  id: string;
  quantity: number;
  variant: {
    id: string;
    priceInPaisa: number;
    stockOnHand: number;
    stockReserved: number;
    deletedAt: Date | null;
    optionValues: { optionValue: { value: string; option: { name: string; position: number } } }[];
    product: {
      id: string;
      slug: string;
      title: string;
      status: "DRAFT" | "ACTIVE" | "ARCHIVED";
      deletedAt: Date | null;
      images: { url: string; alt: string | null }[];
    };
    images: { url: string }[];
  };
}

/** Human variant label from option values, ordered by option position: "Black · M". */
export function buildVariantLabel(
  optionValues: CartItemRow["variant"]["optionValues"],
): string | undefined {
  if (optionValues.length === 0) return undefined;
  return optionValues
    .map((ov) => ov.optionValue)
    .sort((a, b) => a.option.position - b.option.position)
    .map((ov) => ov.value)
    .join(" · ");
}

/**
 * Whether a variant is still purchasable at all: not soft-deleted, and its
 * product is ACTIVE and not soft-deleted. Unpurchasable lines are dropped by the
 * repository so a deleted/archived product can never sit in a live cart.
 */
export function isLinePurchasable(row: CartItemRow): boolean {
  const { variant } = row;
  return (
    variant.deletedAt === null &&
    variant.product.deletedAt === null &&
    variant.product.status === "ACTIVE"
  );
}

/** Map a Prisma cart-item row to the domain {@link CartLine}. */
export function toCartLine(row: CartItemRow): CartLine {
  const { variant } = row;
  const available = availableStock(variant);
  const image = variant.images[0]?.url ?? variant.product.images[0]?.url ?? FALLBACK_IMAGE;

  return {
    id: row.id,
    productId: variant.product.id,
    variantId: variant.id,
    slug: variant.product.slug,
    title: variant.product.title,
    variantLabel: buildVariantLabel(variant.optionValues),
    imageUrl: image,
    unitPricePaisa: variant.priceInPaisa,
    quantity: row.quantity,
    maxQuantity: available,
  };
}
