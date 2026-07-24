/**
 * Checkout repository — the ONLY Prisma consumer for checkout, and the home of
 * the order-creation transaction.
 *
 * `createOrder` converts a cart into an immutable order inside ONE interactive
 * transaction: read cart items → snapshot order + items → **atomically** decrement
 * stock (the oversell guard) → write the inventory ledger → record payment →
 * clear the cart. Any failure rolls the whole thing back. Idempotency is enforced
 * by `Payment.idempotencyKey` (unique): a repeated key returns the existing order
 * instead of creating a duplicate. Prices/totals are computed server-side from
 * live variant prices — the client's numbers are never trusted.
 *
 * Reading the cart's items inside the transaction (rather than via the cart
 * feature) is deliberate: the cart→order conversion + cart clear must be atomic.
 */

import { computeCartTotals, type CartLine, type CartTotals } from "@/domain/cart";
import type { PaymentMethodId } from "@/domain/payment";
import { inventoryRepository, isInventoryError, type StockItem } from "@/features/inventory";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/server/db";

import type { ShippingAddress } from "../domain/address";
import { quoteShipping, type ShippingQuote } from "../domain/shipping";
import { formatOrderNumber } from "../domain/order-number";
import { CheckoutError } from "../lib/errors";
import type { OrderConfirmation } from "../lib/api-contract";
import type { PaymentSettlement, PrismaPaymentMethod, PrismaPaymentStatus } from "../payment/provider";

/** How long a gateway reservation is held before it auto-releases (M2-B4). */
export const RESERVATION_TTL_MS = 15 * 60 * 1000;
import {
  CHECKOUT_CART_ITEM_SELECT,
  type CheckoutCartItemRow,
  isPurchasable,
  ORDER_STATUS_FROM_PRISMA,
  paymentLabel,
  paymentMethodFromPrisma,
  toOrderLine,
} from "./mappers";

const ORDER_NUMBER_RETRIES = 4;

export interface CreateOrderInput {
  cartId: string;
  address: ShippingAddress;
  shipping: ShippingQuote;
  payment: {
    methodId: PaymentMethodId;
    prismaMethod: PrismaPaymentMethod;
    initialStatus: PrismaPaymentStatus;
    settlement: PaymentSettlement;
  };
  idempotencyKey: string;
  userId?: string | null;
}

export interface CreateOrderResult {
  confirmation: OrderConfirmation;
  /** True when an existing order was returned for a repeated idempotency key. */
  replayed: boolean;
  /** The new order's id — present only on a fresh create. */
  orderId?: string;
  /** How the order settles — the service initiates the gateway for `gateway`. */
  settlement?: PaymentSettlement;
  /** Grand total (paisa) — for gateway initiation. */
  amountInPaisa?: number;
}

/** Whether a Prisma error is a unique-constraint violation on a field. */
function isUniqueViolation(error: unknown, field: string): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002" &&
    String(error.meta?.target ?? "").includes(field)
  );
}

function randomOrderToken(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 6);
}

function buildConfirmation(args: {
  orderNumber: string;
  placedAt: Date;
  lines: CartLine[];
  totals: CartTotals;
  address: ShippingAddress;
  shipping: ShippingQuote;
  paymentMethod: PaymentMethodId;
}): OrderConfirmation {
  return {
    orderNumber: args.orderNumber,
    status: "pending",
    placedAt: args.placedAt.toISOString(),
    lines: args.lines,
    totals: args.totals,
    shippingAddress: args.address,
    paymentMethod: args.paymentMethod,
    paymentLabel: paymentLabel(args.paymentMethod),
    shippingZone: args.shipping.zone,
    etaLabel: args.shipping.etaLabel,
  };
}

export const checkoutRepository = {
  /** Find an already-created order by its idempotency key (replay path). */
  async findByIdempotencyKey(key: string): Promise<OrderConfirmation | null> {
    const payment = await db.payment.findUnique({
      where: { idempotencyKey: key },
      select: { order: { select: { orderNumber: true } } },
    });
    if (!payment?.order) return null;
    return this.getOrderConfirmation(payment.order.orderNumber);
  },

  /**
   * Create an order from a cart, transactionally. Returns the confirmation, or
   * the existing order if this idempotency key was already used.
   */
  async createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
    // Fast idempotency path — avoid a doomed transaction on an obvious replay.
    const existing = await this.findByIdempotencyKey(input.idempotencyKey);
    if (existing) return { confirmation: existing, replayed: true };

    const year = new Date().getFullYear();

    for (let attempt = 0; attempt < ORDER_NUMBER_RETRIES; attempt++) {
      const orderNumber = formatOrderNumber(year, randomOrderToken());
      try {
        const created = await db.$transaction(async (tx) => {
          const rows = (await tx.cartItem.findMany({
            where: { cartId: input.cartId },
            orderBy: { createdAt: "asc" },
            select: CHECKOUT_CART_ITEM_SELECT,
          })) as CheckoutCartItemRow[];

          const purchasable = rows.filter(isPurchasable);
          if (purchasable.length === 0) {
            throw new CheckoutError("EMPTY_CART", "Your cart is empty.");
          }

          const mapped = purchasable.map(toOrderLine);
          const lines = mapped.map((m) => m.line);
          const items = mapped.map((m) => m.item);
          const totals = computeCartTotals(lines, { shippingPaisa: input.shipping.feePaisa });
          const vendorId = items[0].vendorId;

          const order = await tx.order.create({
            data: {
              orderNumber,
              userId: input.userId ?? null,
              vendorId,
              status: "PENDING",
              currency: "NPR",
              subtotalInPaisa: totals.subtotalPaisa,
              discountInPaisa: totals.discountPaisa,
              shippingInPaisa: totals.shippingPaisa,
              taxRateBps: 0,
              taxInPaisa: totals.taxPaisa,
              grandTotalInPaisa: totals.totalPaisa,
              shipToName: input.address.fullName,
              shipToPhone: input.address.phone,
              shipToEmail: input.address.email,
              shipToProvince: input.address.province,
              shipToDistrict: input.address.district,
              shipToMunicipality: input.address.municipality,
              shipToWard: input.address.ward || null,
              shipToStreet: input.address.street || null,
              shipToLandmark: input.address.landmark || null,
            },
            select: { id: true, placedAt: true },
          });

          await tx.orderItem.createMany({
            data: items.map((it) => ({ orderId: order.id, ...it })),
          });

          // Stock: COD sells immediately; a gateway order RESERVES (holds) stock
          // until payment is verified. Both are atomic + oversell-safe.
          const stockItems: StockItem[] = items.map((it) => ({
            variantId: it.variantId,
            quantity: it.quantity,
            title: it.titleSnapshot,
          }));
          const isGateway = input.payment.settlement === "gateway";
          if (isGateway) {
            await inventoryRepository.reserve(tx, stockItems, order.id);
          } else {
            await inventoryRepository.sell(tx, stockItems, order.id);
          }

          await tx.payment.create({
            data: {
              orderId: order.id,
              method: input.payment.prismaMethod,
              status: input.payment.initialStatus,
              amountInPaisa: totals.totalPaisa,
              currency: "NPR",
              provider: isGateway ? input.payment.methodId : null,
              reservationExpiresAt: isGateway ? new Date(Date.now() + RESERVATION_TTL_MS) : null,
              idempotencyKey: input.idempotencyKey,
            },
          });

          // Convert the cart: clear its items in the same transaction.
          await tx.cartItem.deleteMany({ where: { cartId: input.cartId } });

          return {
            orderId: order.id,
            amountInPaisa: totals.totalPaisa,
            confirmation: buildConfirmation({
              orderNumber,
              placedAt: order.placedAt,
              lines,
              totals,
              address: input.address,
              shipping: input.shipping,
              paymentMethod: input.payment.methodId,
            }),
          };
        });

        return {
          confirmation: created.confirmation,
          replayed: false,
          orderId: created.orderId,
          settlement: input.payment.settlement,
          amountInPaisa: created.amountInPaisa,
        };
      } catch (error) {
        if (isUniqueViolation(error, "orderNumber")) continue; // regenerate + retry
        if (isUniqueViolation(error, "idempotencyKey")) {
          // Concurrent request with the same key won — return its order.
          const found = await this.findByIdempotencyKey(input.idempotencyKey);
          if (found) return { confirmation: found, replayed: true };
        }
        // A reserve/sell shortfall → the checkout OUT_OF_STOCK error (409).
        if (isInventoryError(error)) throw new CheckoutError("OUT_OF_STOCK", error.message);
        throw error; // CheckoutError (rolled back) or unexpected — propagate
      }
    }

    throw new CheckoutError("INVALID_REQUEST", "Could not place the order, please try again.");
  },

  /** Load a persisted order as the confirmation view, or null if not found. */
  async getOrderConfirmation(orderNumber: string): Promise<OrderConfirmation | null> {
    const order = await db.order.findUnique({
      where: { orderNumber },
      select: {
        orderNumber: true,
        status: true,
        placedAt: true,
        subtotalInPaisa: true,
        discountInPaisa: true,
        shippingInPaisa: true,
        taxInPaisa: true,
        grandTotalInPaisa: true,
        shipToName: true,
        shipToPhone: true,
        shipToEmail: true,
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
            skuSnapshot: true,
            unitPriceInPaisa: true,
            quantity: true,
            product: { select: { slug: true, images: { orderBy: { position: "asc" }, take: 1, select: { url: true } } } },
          },
        },
        payments: { orderBy: { createdAt: "desc" }, take: 1, select: { method: true } },
      },
    });
    if (!order) return null;

    const lines: CartLine[] = order.items.map((it) => ({
      id: it.id,
      productId: it.productId ?? "",
      variantId: it.variantId ?? undefined,
      slug: it.product?.slug ?? "",
      title: it.titleSnapshot,
      variantLabel: it.variantSnapshot ?? undefined,
      imageUrl: it.product?.images[0]?.url ?? "/placeholder-product.svg",
      unitPricePaisa: it.unitPriceInPaisa,
      quantity: it.quantity,
    }));

    const totals: CartTotals = {
      itemCount: order.items.reduce((n, it) => n + it.quantity, 0),
      subtotalPaisa: order.subtotalInPaisa,
      discountPaisa: order.discountInPaisa,
      shippingPaisa: order.shippingInPaisa,
      taxPaisa: order.taxInPaisa,
      totalPaisa: order.grandTotalInPaisa,
    };

    const paymentMethod = paymentMethodFromPrisma(order.payments[0]?.method ?? "COD");
    const shipping = quoteShipping(order.shipToDistrict);

    return {
      orderNumber: order.orderNumber,
      status: ORDER_STATUS_FROM_PRISMA[order.status] ?? "pending",
      placedAt: order.placedAt.toISOString(),
      lines,
      totals,
      shippingAddress: {
        fullName: order.shipToName,
        email: order.shipToEmail ?? "",
        phone: order.shipToPhone,
        province: order.shipToProvince,
        district: order.shipToDistrict,
        municipality: order.shipToMunicipality,
        ward: order.shipToWard ?? undefined,
        street: order.shipToStreet ?? undefined,
        landmark: order.shipToLandmark ?? undefined,
      },
      paymentMethod,
      paymentLabel: paymentLabel(paymentMethod),
      shippingZone: shipping.zone,
      etaLabel: shipping.etaLabel,
    };
  },
};
