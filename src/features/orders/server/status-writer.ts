/**
 * Status writer — the one tx-scoped helper that changes an order's status and
 * records the audit entry. Shared by `orderRepository.updateStatus` (admin/
 * customer transitions) and the payment verify transaction (payment success →
 * confirmed, failure → cancelled), so the write + audit live in one place.
 */

import type { Prisma } from "@/generated/prisma/client";

/** Audit action for a status change. Metadata carries `{ from, to }` (Prisma enums). */
export const ACTION_STATUS_CHANGED = "order.status_changed";

/** Update an order's status and append the audit entry, inside the caller's tx. */
export async function writeStatusChange(
  tx: Prisma.TransactionClient,
  orderId: string,
  fromPrisma: string,
  toPrisma: string,
  actorId: string | null = null,
): Promise<void> {
  await tx.order.update({ where: { id: orderId }, data: { status: toPrisma as never } });
  await tx.auditLog.create({
    data: {
      action: ACTION_STATUS_CHANGED,
      entityType: "Order",
      entityId: orderId,
      actorId,
      metadata: { from: fromPrisma, to: toPrisma },
    },
  });
}
