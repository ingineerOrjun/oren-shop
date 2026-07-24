/**
 * Payment repository — the ONLY Prisma consumer for the payment lifecycle of a
 * gateway order. Its heart is `settle`: given the authoritative gateway lookup,
 * it moves the payment PENDING → PAID (commit stock, confirm order) or PENDING →
 * FAILED (release stock, cancel order) inside ONE transaction, guarded by a
 * conditional update on the payment status. That CAS makes the whole thing
 * **idempotent + retry-safe + duplicate-callback-proof**: only the request that
 * flips PENDING wins and touches stock/order; every other (a replayed callback,
 * a retried verification, a race) is a no-op that returns the settled state.
 *
 * Amount + currency are verified against the order before committing — a
 * mismatch fails the payment (tamper protection). The callback is never trusted;
 * the caller passes the lookup result (server-to-server truth).
 */

import { inventoryRepository, type StockItem } from "@/features/inventory";
import { writeStatusChange } from "@/features/orders/server/status-writer";
import { db } from "@/server/db";

import type { KhaltiLookupResult } from "../gateway/types";

export type SettleOutcome = "success" | "failed" | "expired" | "pending" | "not_found";

export interface SettleResult {
  outcome: SettleOutcome;
  orderNumber?: string;
  orderId?: string;
  recipientEmail?: string | null;
  /** Why a payment failed — for choosing the email + surfacing to the customer. */
  reason?: "gateway_failed" | "expired" | "amount_mismatch" | "user_canceled";
  /** True when this call was the one that transitioned the payment (fires the email). */
  changed: boolean;
}

interface PaymentRow {
  id: string;
  status: string;
  amountInPaisa: number;
  currency: string;
  reservationExpiresAt: Date | null;
  order: {
    id: string;
    orderNumber: string;
    status: string;
    shipToEmail: string | null;
    items: { variantId: string | null; quantity: number; titleSnapshot: string }[];
  };
}

const PAYMENT_WITH_ORDER = {
  id: true,
  status: true,
  amountInPaisa: true,
  currency: true,
  reservationExpiresAt: true,
  order: {
    select: {
      id: true,
      orderNumber: true,
      status: true,
      shipToEmail: true,
      items: { select: { variantId: true, quantity: true, titleSnapshot: true } },
    },
  },
} as const;

function stockItemsOf(row: PaymentRow): StockItem[] {
  return row.order.items
    .filter((it): it is { variantId: string; quantity: number; titleSnapshot: string } => Boolean(it.variantId))
    .map((it) => ({ variantId: it.variantId, quantity: it.quantity, title: it.titleSnapshot }));
}

/** Terminal gateway statuses that mean the payment did not succeed. */
const FAILED_STATUSES = new Set(["User canceled", "Expired", "Failed", "Refunded", "Partially Refunded"]);
const PENDING_STATUSES = new Set(["Pending", "Initiated"]);

export const paymentRepository = {
  /** Attach the gateway pidx to an order's pending payment (after initiation). */
  async setPidx(orderId: string, pidx: string): Promise<void> {
    await db.payment.updateMany({
      where: { orderId, status: "PENDING" },
      data: { providerRef: pidx, provider: "khalti" },
    });
  },

  /** Load a payment (with its order + items) by gateway pidx. */
  async findByPidx(pidx: string): Promise<PaymentRow | null> {
    return db.payment.findFirst({ where: { providerRef: pidx }, select: PAYMENT_WITH_ORDER }) as Promise<PaymentRow | null>;
  },

  /** The current pending gateway payment for an order (for retry/cancel). */
  async findPendingByOrder(orderNumber: string): Promise<PaymentRow | null> {
    return db.payment.findFirst({
      where: { order: { orderNumber }, method: "KHALTI", status: "PENDING" },
      select: PAYMENT_WITH_ORDER,
    }) as Promise<PaymentRow | null>;
  },

  /**
   * Settle a payment from an authoritative gateway lookup. Idempotent + guarded:
   * a repeated/raced call returns the already-settled state without re-touching
   * stock or the order. `treatPendingAsExpired` forces the expiry path (sweep).
   */
  async settle(pidx: string, lookup: KhaltiLookupResult, treatPendingAsExpired = false): Promise<SettleResult> {
    const payment = await this.findByPidx(pidx);
    if (!payment) return { outcome: "not_found", changed: false };

    const base = {
      orderNumber: payment.order.orderNumber,
      orderId: payment.order.id,
      recipientEmail: payment.order.shipToEmail,
    };

    // Already settled — idempotent replay.
    if (payment.status !== "PENDING") {
      return { ...base, outcome: payment.status === "PAID" ? "success" : "failed", changed: false };
    }

    // Decide the outcome from the verified status (+ amount/expiry).
    const amountOk = lookup.totalAmountPaisa === payment.amountInPaisa && payment.currency === "NPR";
    const expired =
      treatPendingAsExpired || (payment.reservationExpiresAt != null && payment.reservationExpiresAt.getTime() < Date.now());

    let target: "success" | "failure";
    let reason: SettleResult["reason"];
    if (lookup.status === "Completed") {
      if (!amountOk) {
        target = "failure";
        reason = "amount_mismatch";
      } else {
        target = "success";
      }
    } else if (FAILED_STATUSES.has(lookup.status)) {
      target = "failure";
      reason = lookup.status === "User canceled" ? "user_canceled" : "gateway_failed";
    } else if (PENDING_STATUSES.has(lookup.status)) {
      if (!expired) return { ...base, outcome: "pending", changed: false };
      target = "failure";
      reason = "expired";
    } else {
      target = "failure";
      reason = "gateway_failed";
    }

    const items = stockItemsOf(payment);

    if (target === "success") {
      const changed = await db.$transaction(async (tx) => {
        const cas = await tx.payment.updateMany({
          where: { id: payment.id, status: "PENDING" },
          data: { status: "PAID", transactionId: lookup.transactionId ?? null, paidAt: new Date(), rawPayload: lookup.raw as never },
        });
        if (cas.count !== 1) return false; // another request already settled it
        await inventoryRepository.commit(tx, items, payment.order.id);
        await writeStatusChange(tx, payment.order.id, payment.order.status, "CONFIRMED");
        return true;
      });
      if (!changed) {
        const fresh = await this.findByPidx(pidx);
        return { ...base, outcome: fresh?.status === "PAID" ? "success" : "failed", changed: false };
      }
      return { ...base, outcome: "success", changed: true };
    }

    // Failure / expiry.
    const changed = await db.$transaction(async (tx) => {
      const cas = await tx.payment.updateMany({
        where: { id: payment.id, status: "PENDING" },
        data: { status: "FAILED", rawPayload: lookup.raw as never },
      });
      if (cas.count !== 1) return false;
      await inventoryRepository.release(tx, items, payment.order.id);
      await writeStatusChange(tx, payment.order.id, payment.order.status, "CANCELLED");
      return true;
    });
    if (!changed) {
      const fresh = await this.findByPidx(pidx);
      return { ...base, outcome: fresh?.status === "PAID" ? "success" : "failed", changed: false };
    }
    return { ...base, outcome: reason === "expired" ? "expired" : "failed", reason, changed: true };
  },

  /**
   * Cancel a pending gateway reservation for an order (explicit customer/admin
   * cancel of an unpaid Khalti order): release stock, cancel the order, mark the
   * payment CANCELLED — guarded so it can't race a concurrent verification.
   */
  async cancelReservation(orderNumber: string): Promise<SettleResult> {
    const payment = await this.findPendingByOrder(orderNumber);
    if (!payment) return { outcome: "not_found", changed: false };
    const items = stockItemsOf(payment);
    const changed = await db.$transaction(async (tx) => {
      const cas = await tx.payment.updateMany({
        where: { id: payment.id, status: "PENDING" },
        data: { status: "CANCELLED" },
      });
      if (cas.count !== 1) return false;
      await inventoryRepository.release(tx, items, payment.order.id);
      await writeStatusChange(tx, payment.order.id, payment.order.status, "CANCELLED");
      return true;
    });
    return {
      outcome: "failed",
      orderNumber: payment.order.orderNumber,
      orderId: payment.order.id,
      recipientEmail: payment.order.shipToEmail,
      reason: "user_canceled",
      changed,
    };
  },

  /** Pending gateway reservations past their expiry — for the sweep. */
  async findExpiredReservations(limit = 50): Promise<{ pidx: string | null; orderNumber: string }[]> {
    const rows = await db.payment.findMany({
      where: { method: "KHALTI", status: "PENDING", reservationExpiresAt: { lt: new Date() } },
      take: limit,
      select: { providerRef: true, order: { select: { orderNumber: true } } },
    });
    return rows.map((r) => ({ pidx: r.providerRef, orderNumber: r.order.orderNumber }));
  },
};
