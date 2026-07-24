/**
 * Orders mappers — Prisma order rows → the orders domain views. Pure (no Prisma
 * client calls). Money/status come straight from the immutable order snapshot;
 * the ETA is recomputed from the destination district (reusing the catalog's
 * single source of truth), and the timeline is supplied by the repository (built
 * from the audit log).
 */

import type { CartLine, CartTotals } from "@/domain/cart";
import { ORDER_STATUS_FROM_PRISMA, type OrderStatus, type OrderTimelineStep } from "@/domain/order";
import { paymentLabel, paymentMethodFromPrisma } from "@/domain/payment";
// Deep import of the pure delivery domain (not the catalog barrel) — server-only here.
import { estimateDelivery } from "@/features/catalog/domain/delivery";

import { isCancellable } from "../domain/state-machine";
import type { AdminOrderListItem, OrderAddress, OrderDetail, OrderListItem } from "../domain/types";

const FALLBACK_IMAGE = "/placeholder-product.svg";

const IMAGE_SELECT = { orderBy: { position: "asc" }, take: 1, select: { url: true } } as const;

/** Selection for list rows (account history + admin table). */
export const ORDER_LIST_SELECT = {
  orderNumber: true,
  status: true,
  placedAt: true,
  grandTotalInPaisa: true,
  shipToName: true,
  items: { select: { quantity: true, product: { select: { images: IMAGE_SELECT } } } },
  payments: { orderBy: { createdAt: "desc" }, take: 1, select: { method: true } },
} as const;

/** Selection for the full detail view. */
export const ORDER_DETAIL_SELECT = {
  orderNumber: true,
  status: true,
  placedAt: true,
  subtotalInPaisa: true,
  discountInPaisa: true,
  shippingInPaisa: true,
  taxInPaisa: true,
  grandTotalInPaisa: true,
  shipToName: true,
  shipToEmail: true,
  shipToPhone: true,
  shipToProvince: true,
  shipToDistrict: true,
  shipToMunicipality: true,
  shipToWard: true,
  shipToStreet: true,
  shipToLandmark: true,
  items: {
    select: {
      id: true,
      productId: true,
      variantId: true,
      titleSnapshot: true,
      variantSnapshot: true,
      unitPriceInPaisa: true,
      quantity: true,
      product: { select: { slug: true, images: IMAGE_SELECT } },
    },
  },
  payments: {
    orderBy: { createdAt: "desc" },
    take: 1,
    select: { method: true, status: true, providerRef: true, transactionId: true, paidAt: true },
  },
} as const;

type ListRow = {
  orderNumber: string;
  status: string;
  placedAt: Date;
  grandTotalInPaisa: number;
  shipToName: string;
  items: { quantity: number; product: { images: { url: string }[] } | null }[];
  payments: { method: string }[];
};

export function toOrderListItem(row: ListRow): OrderListItem {
  return {
    orderNumber: row.orderNumber,
    status: ORDER_STATUS_FROM_PRISMA[row.status] ?? "pending",
    placedAt: row.placedAt.toISOString(),
    itemCount: row.items.reduce((n, it) => n + it.quantity, 0),
    totalPaisa: row.grandTotalInPaisa,
    thumbnails: row.items.slice(0, 4).map((it) => it.product?.images[0]?.url ?? FALLBACK_IMAGE),
  };
}

export function toAdminOrderListItem(row: ListRow): AdminOrderListItem {
  const method = paymentMethodFromPrisma(row.payments[0]?.method ?? "COD");
  return { ...toOrderListItem(row), customerName: row.shipToName, paymentLabel: paymentLabel(method) };
}

type DetailRow = {
  orderNumber: string;
  status: string;
  placedAt: Date;
  subtotalInPaisa: number;
  discountInPaisa: number;
  shippingInPaisa: number;
  taxInPaisa: number;
  grandTotalInPaisa: number;
  shipToName: string;
  shipToEmail: string | null;
  shipToPhone: string;
  shipToProvince: string;
  shipToDistrict: string;
  shipToMunicipality: string;
  shipToWard: string | null;
  shipToStreet: string | null;
  shipToLandmark: string | null;
  items: {
    id: string;
    productId: string | null;
    variantId: string | null;
    titleSnapshot: string;
    variantSnapshot: string | null;
    unitPriceInPaisa: number;
    quantity: number;
    product: { slug: string; images: { url: string }[] } | null;
  }[];
  payments: {
    method: string;
    status: string;
    providerRef: string | null;
    transactionId: string | null;
    paidAt: Date | null;
  }[];
};

const PAYMENT_STATUS_FROM_PRISMA: Record<string, OrderDetail["payment"]["status"]> = {
  PENDING: "pending",
  AUTHORIZED: "authorized",
  PAID: "paid",
  FAILED: "failed",
  CANCELLED: "cancelled",
  REFUNDED: "refunded",
};

function toAddress(row: DetailRow): OrderAddress {
  return {
    fullName: row.shipToName,
    email: row.shipToEmail ?? "",
    phone: row.shipToPhone,
    province: row.shipToProvince,
    district: row.shipToDistrict,
    municipality: row.shipToMunicipality,
    ward: row.shipToWard ?? undefined,
    street: row.shipToStreet ?? undefined,
    landmark: row.shipToLandmark ?? undefined,
  };
}

export function toOrderDetail(row: DetailRow, timeline: OrderTimelineStep[]): OrderDetail {
  const status: OrderStatus = ORDER_STATUS_FROM_PRISMA[row.status] ?? "pending";
  const lines: CartLine[] = row.items.map((it) => ({
    id: it.id,
    productId: it.productId ?? "",
    variantId: it.variantId ?? undefined,
    slug: it.product?.slug ?? "",
    title: it.titleSnapshot,
    variantLabel: it.variantSnapshot ?? undefined,
    imageUrl: it.product?.images[0]?.url ?? FALLBACK_IMAGE,
    unitPricePaisa: it.unitPriceInPaisa,
    quantity: it.quantity,
  }));
  const totals: CartTotals = {
    itemCount: row.items.reduce((n, it) => n + it.quantity, 0),
    subtotalPaisa: row.subtotalInPaisa,
    discountPaisa: row.discountInPaisa,
    shippingPaisa: row.shippingInPaisa,
    taxPaisa: row.taxInPaisa,
    totalPaisa: row.grandTotalInPaisa,
  };
  const p = row.payments[0];
  const method = paymentMethodFromPrisma(p?.method ?? "COD");
  const paymentStatus = PAYMENT_STATUS_FROM_PRISMA[p?.status ?? "PENDING"] ?? "pending";
  const isGatewayPending = p?.method === "KHALTI" && p?.status === "PENDING";

  return {
    orderNumber: row.orderNumber,
    status,
    placedAt: row.placedAt.toISOString(),
    lines,
    totals,
    shippingAddress: toAddress(row),
    paymentMethod: method,
    paymentLabel: paymentLabel(method),
    payment: {
      method,
      label: paymentLabel(method),
      status: paymentStatus,
      isGatewayPending,
      gatewayRef: p?.providerRef ?? undefined,
      transactionId: p?.transactionId ?? undefined,
      paidAt: p?.paidAt?.toISOString(),
    },
    etaLabel: estimateDelivery(row.shipToDistrict).label,
    timeline,
    // A gateway order awaiting payment is cancelled via the payment flow, not here.
    canCancel: isCancellable(status) && !isGatewayPending,
  };
}
