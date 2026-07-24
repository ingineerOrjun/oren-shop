/**
 * Orders repository — the ONLY Prisma consumer for order reads + status changes.
 *
 * `updateStatus` is transactional and state-machine-validated: an illegal
 * transition never persists, every change writes an audit-log entry, and a
 * cancellation restores stock via the inventory ledger (single source of truth).
 * Reads return domain views (never Prisma models); the detail view's timeline is
 * assembled from the audit log.
 */

import { ORDER_STATUS_FROM_PRISMA, orderStatusToPrisma, type OrderStatus } from "@/domain/order";
import { inventoryRepository } from "@/features/inventory";
import { db } from "@/server/db";

import { getTimeline, InvalidTransitionError, transition } from "../domain/state-machine";
import type { AdminOrderListItem, OrderDetail, OrderListItem, OrderPage } from "../domain/types";
import { formatOrderDateTime } from "../lib/format";
import { OrderError } from "../lib/errors";
import {
  ORDER_DETAIL_SELECT,
  ORDER_LIST_SELECT,
  toAdminOrderListItem,
  toOrderDetail,
  toOrderListItem,
} from "./mappers";
import { ACTION_STATUS_CHANGED, writeStatusChange } from "./status-writer";

export interface AdminOrderQuery {
  search?: string;
  status?: OrderStatus;
  page?: number;
  perPage?: number;
}

export interface StatusChangeResult {
  from: OrderStatus;
  to: OrderStatus;
  detail: OrderDetail;
  /** Order id + recipient, for the caller to enqueue the matching email. */
  orderId: string;
  recipientEmail: string | null;
}

/** Build the status→timestamp map for an order from the audit log (+ placedAt). */
async function buildTimeline(orderId: string, placedAt: Date, current: OrderStatus) {
  const audits = await db.auditLog.findMany({
    where: { entityType: "Order", entityId: orderId, action: ACTION_STATUS_CHANGED },
    orderBy: { createdAt: "asc" },
    select: { metadata: true, createdAt: true },
  });
  const stamps: Partial<Record<OrderStatus, string>> = {
    pending: formatOrderDateTime(placedAt.toISOString()),
  };
  for (const a of audits) {
    const to = (a.metadata as { to?: string } | null)?.to;
    const domain = to ? ORDER_STATUS_FROM_PRISMA[to] : undefined;
    if (domain) stamps[domain] = formatOrderDateTime(a.createdAt.toISOString());
  }
  return getTimeline(current, stamps);
}

export const orderRepository = {
  /** Full order detail (with audit-derived timeline), or null if not found. */
  async getOrderDetail(orderNumber: string): Promise<OrderDetail | null> {
    const order = await db.order.findUnique({
      where: { orderNumber },
      select: { id: true, ...ORDER_DETAIL_SELECT },
    });
    if (!order) return null;
    const current = ORDER_STATUS_FROM_PRISMA[order.status] ?? "pending";
    const timeline = await buildTimeline(order.id, order.placedAt, current);
    return toOrderDetail(order, timeline);
  },

  /** Orders by number (account history — the browser's own orders), newest first. */
  async listByOrderNumbers(
    orderNumbers: string[],
    opts: { page?: number; perPage?: number } = {},
  ): Promise<OrderPage<OrderListItem>> {
    const page = Math.max(1, opts.page ?? 1);
    const perPage = opts.perPage ?? 10;
    if (orderNumbers.length === 0) return { items: [], total: 0, page, perPage };

    const where = { orderNumber: { in: orderNumbers } };
    const [rows, total] = await Promise.all([
      db.order.findMany({
        where,
        select: ORDER_LIST_SELECT,
        orderBy: { placedAt: "desc" },
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      db.order.count({ where }),
    ]);
    return { items: rows.map(toOrderListItem), total, page, perPage };
  },

  /** All orders for the admin table — search (number/name/phone) + status filter + pagination. */
  async listAllOrders(query: AdminOrderQuery = {}): Promise<OrderPage<AdminOrderListItem>> {
    const page = Math.max(1, query.page ?? 1);
    const perPage = query.perPage ?? 20;
    const search = query.search?.trim();

    const where = {
      ...(query.status ? { status: orderStatusToPrisma(query.status) as never } : {}),
      ...(search
        ? {
            OR: [
              { orderNumber: { contains: search, mode: "insensitive" as const } },
              { shipToName: { contains: search, mode: "insensitive" as const } },
              { shipToPhone: { contains: search } },
            ],
          }
        : {}),
    };

    const [rows, total] = await Promise.all([
      db.order.findMany({
        where,
        select: ORDER_LIST_SELECT,
        orderBy: { placedAt: "desc" },
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      db.order.count({ where }),
    ]);
    return { items: rows.map(toAdminOrderListItem), total, page, perPage };
  },

  /**
   * Change an order's status, transactionally. Validates the transition via the
   * state machine (illegal → OrderError), writes an audit entry, and on
   * cancellation restores stock (RELEASE movements + increment). Refunds change
   * no stock. Returns the fresh detail + the recipient for the follow-up email.
   */
  async updateStatus(orderNumber: string, to: OrderStatus, actorId?: string | null): Promise<StatusChangeResult> {
    const order = await db.order.findUnique({
      where: { orderNumber },
      select: {
        id: true,
        status: true,
        shipToEmail: true,
        items: { select: { variantId: true, quantity: true, titleSnapshot: true } },
        payments: { orderBy: { createdAt: "desc" }, take: 1, select: { method: true, status: true } },
      },
    });
    if (!order) throw new OrderError("ORDER_NOT_FOUND", "Order not found.");

    const from = ORDER_STATUS_FROM_PRISMA[order.status] ?? "pending";
    try {
      transition(from, to); // throws on illegal change
    } catch (e) {
      if (e instanceof InvalidTransitionError) {
        throw new OrderError("INVALID_TRANSITION", `Can't change a ${from} order to ${to}.`);
      }
      throw e;
    }

    // A gateway order whose payment is still pending holds *reserved* stock — its
    // cancellation must go through the payment flow (release + refund the hold),
    // not this committed-stock path. Guard against inflating stock.
    const payment = order.payments[0];
    const reservedPending = payment?.method === "KHALTI" && payment?.status === "PENDING";
    if (to === "cancelled" && reservedPending) {
      throw new OrderError("PAYMENT_PENDING", "This order's payment is still pending — cancel it from the payment step.");
    }

    const stockItems = order.items
      .filter((it): it is { variantId: string; quantity: number; titleSnapshot: string } => Boolean(it.variantId))
      .map((it) => ({ variantId: it.variantId, quantity: it.quantity, title: it.titleSnapshot }));

    await db.$transaction(async (tx) => {
      await writeStatusChange(tx, order.id, order.status, orderStatusToPrisma(to), actorId ?? null);
      // Cancelling a committed sale (COD, or a paid gateway order) returns stock.
      if (to === "cancelled") {
        await inventoryRepository.restock(tx, stockItems, order.id);
      }
      // Refund: no stock change (goods already delivered).
    });

    const detail = await this.getOrderDetail(orderNumber);
    if (!detail) throw new OrderError("ORDER_NOT_FOUND", "Order not found.");
    return { from, to, detail, orderId: order.id, recipientEmail: order.shipToEmail };
  },
};
