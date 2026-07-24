/**
 * Email repository — the ONLY Prisma consumer for the OrderEmail dedup/record
 * table. The `@@unique([orderId, type])` constraint makes a duplicate email of
 * the same type impossible to record; this layer reads the current state and
 * upserts the outcome of a send.
 */

import { db } from "@/server/db";

import type { OrderEmailType } from "../types";

export type EmailRecordStatus = "SENT" | "FAILED";

export const emailRepository = {
  /** Current delivery status for (order, type), or null if never attempted. */
  async getStatus(orderId: string, type: OrderEmailType): Promise<EmailRecordStatus | null> {
    const row = await db.orderEmail.findUnique({
      where: { orderId_type: { orderId, type } },
      select: { status: true },
    });
    return (row?.status as EmailRecordStatus | undefined) ?? null;
  },

  /** Record (or update on retry) the outcome of a send. */
  async record(input: {
    orderId: string;
    type: OrderEmailType;
    status: EmailRecordStatus;
    provider: string;
    recipient: string;
    providerMessageId?: string;
    error?: string;
  }): Promise<void> {
    const data = {
      status: input.status as never,
      provider: input.provider,
      recipient: input.recipient,
      providerMessageId: input.providerMessageId ?? null,
      error: input.error ?? null,
    };
    await db.orderEmail.upsert({
      where: { orderId_type: { orderId: input.orderId, type: input.type } },
      create: { orderId: input.orderId, type: input.type as never, ...data },
      update: data,
    });
  },

  /** How many distinct emails have been recorded for an order (test/ops). */
  async countForOrder(orderId: string): Promise<number> {
    return db.orderEmail.count({ where: { orderId } });
  },
};
