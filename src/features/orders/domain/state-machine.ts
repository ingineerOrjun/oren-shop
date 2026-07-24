/**
 * Order lifecycle state machine — pure domain (no Prisma, no React).
 *
 * The single source of truth for *which* status changes are legal. Status
 * labels/tones + the happy-path flow live in `@/domain/order` (the shared
 * contract); this module owns the transition graph and the guards. Repositories
 * validate every write through `transition()` so an invalid status can never be
 * persisted.
 *
 * Rules encoded in the graph:
 *  - Happy path: pending → confirmed → processing → packed → shipped →
 *    out_for_delivery → delivered.
 *  - Cancel is allowed only BEFORE shipping (pending…packed → cancelled).
 *  - Refund is allowed only AFTER delivery (delivered → refunded).
 *  - cancelled / refunded are terminal.
 */

import {
  buildOrderTimeline,
  ORDER_STATUS_META,
  type OrderStatus,
  type OrderTimelineStep,
  type StatusTone,
} from "@/domain/order";

/** Legal next statuses for each status (the lifecycle graph). */
export const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["packed", "cancelled"],
  packed: ["shipped", "cancelled"],
  shipped: ["out_for_delivery"],
  out_for_delivery: ["delivered"],
  delivered: ["refunded"],
  cancelled: [],
  refunded: [],
};

/** Thrown by {@link transition} when a status change isn't allowed. */
export class InvalidTransitionError extends Error {
  readonly from: OrderStatus;
  readonly to: OrderStatus;
  constructor(from: OrderStatus, to: OrderStatus) {
    super(`Invalid order transition: ${from} → ${to}`);
    this.name = "InvalidTransitionError";
    this.from = from;
    this.to = to;
  }
}

/** The statuses an order can move to next. */
export function nextStatuses(from: OrderStatus): readonly OrderStatus[] {
  return ORDER_TRANSITIONS[from];
}

/** Whether `from → to` is a legal transition. */
export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_TRANSITIONS[from].includes(to);
}

/**
 * Apply a transition, returning the new status. Throws
 * {@link InvalidTransitionError} for an illegal change (including no-op self
 * transitions) so callers can't persist an invalid status.
 */
export function transition(from: OrderStatus, to: OrderStatus): OrderStatus {
  if (!canTransition(from, to)) throw new InvalidTransitionError(from, to);
  return to;
}

/** A terminal status has no further transitions. */
export function isTerminal(status: OrderStatus): boolean {
  return ORDER_TRANSITIONS[status].length === 0;
}

/** Whether the order can still be cancelled (before shipping). */
export function isCancellable(status: OrderStatus): boolean {
  return canTransition(status, "cancelled");
}

/** Whether the order can be refunded (after delivery). */
export function isRefundable(status: OrderStatus): boolean {
  return canTransition(status, "refunded");
}

/** Presentation badge (label + tone) for a status — from the shared meta. */
export function getBadge(status: OrderStatus): { label: string; tone: StatusTone } {
  return ORDER_STATUS_META[status];
}

/** Badge tone/colour for a status. */
export function getColor(status: OrderStatus): StatusTone {
  return ORDER_STATUS_META[status].tone;
}

/** Build the timeline for an order's current status (+ optional timestamps). */
export function getTimeline(
  current: OrderStatus,
  timestamps?: Partial<Record<OrderStatus, string>>,
): OrderTimelineStep[] {
  return buildOrderTimeline(current, timestamps);
}
