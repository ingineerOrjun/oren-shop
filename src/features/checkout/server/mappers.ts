/**
 * Checkout mappers — the boundary between Prisma rows and the checkout's domain
 * shapes. Pure: build order-line snapshots from cart-item rows, and the
 * confirmation view from a persisted order. No Prisma client calls here.
 */

import type { CartLine } from "@/domain/cart";
import type { OrderStatus } from "@/domain/order";
import { PAYMENT_METHODS, type PaymentMethodId } from "@/domain/payment";

const FALLBACK_IMAGE = "/placeholder-product.svg";

// ── Cart item → order line (at checkout) ─────────────────────────────────────

/** Prisma selection for reading a cart's items inside the order transaction. */
export const CHECKOUT_CART_ITEM_SELECT = {
  quantity: true,
  variant: {
    select: {
      id: true,
      sku: true,
      vendorId: true,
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
          images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
        },
      },
      images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
    },
  },
} as const;

export interface CheckoutCartItemRow {
  quantity: number;
  variant: {
    id: string;
    sku: string;
    vendorId: string;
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
      images: { url: string }[];
    };
    images: { url: string }[];
  };
}

/** Immutable snapshot fields for an OrderItem row. */
export interface OrderItemSeed {
  vendorId: string;
  productId: string;
  variantId: string;
  titleSnapshot: string;
  variantSnapshot: string | null;
  skuSnapshot: string;
  unitPriceInPaisa: number;
  quantity: number;
  lineTotalInPaisa: number;
}

/** Whether a cart-item row is still purchasable (not deleted, product active). */
export function isPurchasable(row: CheckoutCartItemRow): boolean {
  const { variant } = row;
  return variant.deletedAt === null && variant.product.deletedAt === null && variant.product.status === "ACTIVE";
}

function sortedOptions(row: CheckoutCartItemRow) {
  return row.variant.optionValues
    .map((ov) => ov.optionValue)
    .sort((a, b) => a.option.position - b.option.position);
}

/** Short variant label ("Black · M") — omitted when there are no options. */
function variantLabel(row: CheckoutCartItemRow): string | undefined {
  const opts = sortedOptions(row);
  return opts.length ? opts.map((o) => o.value).join(" · ") : undefined;
}

/** Long variant snapshot ("Color: Black / Size: M") for the immutable order line. */
function variantSnapshot(row: CheckoutCartItemRow): string | null {
  const opts = sortedOptions(row);
  return opts.length ? opts.map((o) => `${o.option.name}: ${o.value}`).join(" / ") : null;
}

function imageFor(row: CheckoutCartItemRow): string {
  return row.variant.images[0]?.url ?? row.variant.product.images[0]?.url ?? FALLBACK_IMAGE;
}

/** Build the domain display line + the immutable OrderItem snapshot from a row. */
export function toOrderLine(row: CheckoutCartItemRow): { line: CartLine; item: OrderItemSeed } {
  const { variant } = row;
  const unit = variant.priceInPaisa;
  const lineTotal = unit * row.quantity;

  const line: CartLine = {
    id: variant.id,
    productId: variant.product.id,
    variantId: variant.id,
    slug: variant.product.slug,
    title: variant.product.title,
    variantLabel: variantLabel(row),
    imageUrl: imageFor(row),
    unitPricePaisa: unit,
    quantity: row.quantity,
  };

  const item: OrderItemSeed = {
    vendorId: variant.vendorId,
    productId: variant.product.id,
    variantId: variant.id,
    titleSnapshot: variant.product.title,
    variantSnapshot: variantSnapshot(row),
    skuSnapshot: variant.sku,
    unitPriceInPaisa: unit,
    quantity: row.quantity,
    lineTotalInPaisa: lineTotal,
  };

  return { line, item };
}

// ── Enum maps (Prisma → domain) ──────────────────────────────────────────────

export const ORDER_STATUS_FROM_PRISMA: Record<string, OrderStatus> = {
  PENDING: "placed",
  CONFIRMED: "confirmed",
  PROCESSING: "processing",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
  REFUNDED: "refunded",
};

const PAYMENT_METHOD_FROM_PRISMA: Record<string, PaymentMethodId> = {
  COD: "cod",
  KHALTI: "khalti",
  ESEWA: "esewa",
};

/** Map a Prisma PaymentMethod to the domain id (defaults to COD for safety). */
export function paymentMethodFromPrisma(method: string): PaymentMethodId {
  return PAYMENT_METHOD_FROM_PRISMA[method] ?? "cod";
}

/** Human label for a payment method id (from the payment domain, single source). */
export function paymentLabel(id: PaymentMethodId): string {
  return PAYMENT_METHODS.find((m) => m.id === id)?.label ?? id;
}
