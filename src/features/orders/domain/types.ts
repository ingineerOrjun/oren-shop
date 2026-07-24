/**
 * Orders domain contracts — the shapes the account + admin UIs depend on.
 * Repositories map Prisma → these at the boundary. Money is integer paisa.
 */

import type { CartLine, CartTotals } from "@/domain/cart";
import type { OrderStatus, OrderTimelineStep } from "@/domain/order";
import type { PaymentMethodId } from "@/domain/payment";

/** Immutable shipping/contact snapshot as stored on the order. */
export interface OrderAddress {
  fullName: string;
  email: string;
  phone: string;
  province: string;
  district: string;
  municipality: string;
  ward?: string;
  street?: string;
  landmark?: string;
}

/** Compact order for lists (account history, admin table). */
export interface OrderListItem {
  orderNumber: string;
  status: OrderStatus;
  placedAt: string; // ISO
  itemCount: number;
  totalPaisa: number;
  /** Up to 4 line thumbnails. */
  thumbnails: string[];
}

/** Admin list row adds who ordered + how they paid. */
export interface AdminOrderListItem extends OrderListItem {
  customerName: string;
  paymentLabel: string;
}

/** Payment view for an order (customer receipt + admin visibility). */
export interface OrderPaymentInfo {
  method: PaymentMethodId;
  label: string;
  /** Domain payment status. */
  status: "pending" | "authorized" | "paid" | "failed" | "cancelled" | "refunded";
  /** Khalti (or other gateway) payment awaiting the customer — show pay/cancel. */
  isGatewayPending: boolean;
  /** Gateway payment reference (Khalti pidx). */
  gatewayRef?: string;
  /** Gateway transaction id on success. */
  transactionId?: string;
  paidAt?: string;
}

/** Full order for the detail page (timeline + items + money + address + payment). */
export interface OrderDetail {
  orderNumber: string;
  status: OrderStatus;
  placedAt: string; // ISO
  lines: CartLine[];
  totals: CartTotals;
  shippingAddress: OrderAddress;
  paymentMethod: PaymentMethodId;
  paymentLabel: string;
  payment: OrderPaymentInfo;
  etaLabel: string;
  /** Status trail with timestamps (from the audit log). */
  timeline: OrderTimelineStep[];
  /** Whether the order can still be cancelled by the customer (before shipping). */
  canCancel: boolean;
}

/** A page of results. */
export interface OrderPage<T> {
  items: T[];
  total: number;
  page: number;
  perPage: number;
}
