/**
 * Orders service — server orchestration for the account + admin surfaces.
 *
 * Guest reads authorize via the order-access cookie (no enumeration). Admin
 * status changes go through the repository (state-machine-validated, audited,
 * stock-restoring) and then enqueue the matching transactional email
 * (non-blocking, deduped by the email feature). Server-only.
 */

import type { OrderStatus } from "@/domain/order";
import { queueOrderEmail, type OrderEmailType } from "@/features/email";

import type { AdminOrderListItem, OrderDetail, OrderListItem, OrderPage } from "../domain/types";
import { accessibleOrderNumbers, canAccessOrder } from "./access";
import { buildOrderEmailData } from "./email-data";
import { orderRepository, type AdminOrderQuery } from "./order.repository";

/** The email to send when an order reaches a status (others send nothing). */
const EMAIL_FOR_STATUS: Partial<Record<OrderStatus, OrderEmailType>> = {
  confirmed: "ORDER_CONFIRMED",
  packed: "ORDER_PACKED",
  shipped: "ORDER_SHIPPED",
  out_for_delivery: "ORDER_OUT_FOR_DELIVERY",
  delivered: "ORDER_DELIVERED",
  cancelled: "ORDER_CANCELLED",
};

// ── Customer (guest) ─────────────────────────────────────────────────────────

/** The browser's own orders (from the access cookie), paginated, newest first. */
export async function getGuestOrderHistory(opts: { page?: number; perPage?: number } = {}): Promise<OrderPage<OrderListItem>> {
  const numbers = await accessibleOrderNumbers();
  return orderRepository.listByOrderNumbers(numbers, opts);
}

/** A single order the browser is authorized to view, or null (not found / not owned). */
export async function getGuestOrderDetail(orderNumber: string): Promise<OrderDetail | null> {
  if (!(await canAccessOrder(orderNumber))) return null;
  return orderRepository.getOrderDetail(orderNumber);
}

// ── Admin ────────────────────────────────────────────────────────────────────

/** All orders for the admin table (search + status filter + pagination). */
export async function listOrdersForAdmin(query: AdminOrderQuery): Promise<OrderPage<AdminOrderListItem>> {
  return orderRepository.listAllOrders(query);
}

/** A single order for admin (already authorized by the admin gate). */
export async function getOrderForAdmin(orderNumber: string): Promise<OrderDetail | null> {
  return orderRepository.getOrderDetail(orderNumber);
}

/**
 * Transition an order's status (admin). The repository validates the change,
 * audits it, and restores stock on cancel; this then enqueues the matching
 * customer email (non-blocking, deduped). Throws OrderError for not-found /
 * invalid transitions.
 */
export async function transitionOrderStatus(
  orderNumber: string,
  to: OrderStatus,
  actorId?: string | null,
): Promise<{ detail: OrderDetail; emailQueued: boolean }> {
  const result = await orderRepository.updateStatus(orderNumber, to, actorId);

  const emailType = EMAIL_FOR_STATUS[to];
  let emailQueued = false;
  if (emailType && result.recipientEmail) {
    queueOrderEmail(
      emailType,
      buildOrderEmailData({
        orderId: result.orderId,
        orderNumber: result.detail.orderNumber,
        address: result.detail.shippingAddress,
        lines: result.detail.lines.map((l) => ({
          title: l.title,
          variantLabel: l.variantLabel,
          quantity: l.quantity,
          unitPricePaisa: l.unitPricePaisa,
        })),
        totals: result.detail.totals,
        etaLabel: result.detail.etaLabel,
        paymentLabel: result.detail.paymentLabel,
      }),
    );
    emailQueued = true;
  }

  return { detail: result.detail, emailQueued };
}
