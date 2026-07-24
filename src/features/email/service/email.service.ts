/**
 * Email service — orchestrates a transactional order email: dedup → render →
 * send (via the active provider) → record the outcome. The OrderEmail table's
 * unique (order, type) constraint + the SENT dedup here guarantee no duplicate
 * email is ever sent for an order. Failures are recorded (retryable) and never
 * thrown into the caller.
 */

import { emailProvider } from "../providers/registry";
import { emailQueue } from "../queue/queue";
import { emailRepository } from "../server/email.repository";
import { renderOrderEmail } from "../templates/render";
import type { OrderEmailData, OrderEmailType } from "../types";

export interface SendOutcome {
  sent: boolean;
  /** True when a prior successful send was found (deduped) or there's no recipient. */
  skipped: boolean;
  error?: string;
}

/**
 * Send an order email now (awaitable). Idempotent: a type already SENT for the
 * order is skipped. Used directly by tests/smoke; production callers usually go
 * through {@link queueOrderEmail} to avoid blocking.
 */
export async function sendOrderEmail(type: OrderEmailType, data: OrderEmailData): Promise<SendOutcome> {
  if (!data.email) return { sent: false, skipped: true, error: "no recipient" };

  // Dedup — never re-send a successfully delivered email of this type.
  if ((await emailRepository.getStatus(data.orderId, type)) === "SENT") {
    return { sent: false, skipped: true };
  }

  const message = { to: data.email, ...(await renderOrderEmail(type, data)) };
  const result = await emailProvider().send(message);

  await emailRepository.record({
    orderId: data.orderId,
    type,
    status: result.ok ? "SENT" : "FAILED",
    provider: result.provider,
    recipient: data.email,
    providerMessageId: result.messageId,
    error: result.error,
  });

  return { sent: result.ok, skipped: false, error: result.error };
}

/**
 * Enqueue an order email — non-blocking (fire-and-forget via the email queue).
 * The launch queue runs it immediately; callers (checkout, admin) never wait on
 * delivery.
 */
export function queueOrderEmail(type: OrderEmailType, data: OrderEmailData): void {
  emailQueue().enqueue(() => sendOrderEmail(type, data));
}
