/**
 * Order domain — order status model + timeline (single source of truth).
 *
 * Backend-agnostic contract the UI depends on. The happy-path flow is linear;
 * `cancelled`/`refunded` are terminal branches. Status → label/tone lives here
 * so badges and timelines never diverge. Money is integer paisa.
 */

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

/** The linear fulfilment flow (excludes terminal branches). */
export const ORDER_FLOW: OrderStatus[] = [
  "placed",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
];

export type StatusTone = "info" | "brand" | "success" | "warning" | "error" | "neutral";

/** Presentation metadata per status (label + badge tone). */
export const ORDER_STATUS_META: Record<OrderStatus, { label: string; tone: StatusTone }> = {
  placed: { label: "Placed", tone: "info" },
  confirmed: { label: "Confirmed", tone: "brand" },
  processing: { label: "Processing", tone: "brand" },
  shipped: { label: "Shipped", tone: "info" },
  delivered: { label: "Delivered", tone: "success" },
  cancelled: { label: "Cancelled", tone: "error" },
  refunded: { label: "Refunded", tone: "warning" },
};

export interface OrderTimelineStep {
  status: OrderStatus;
  label: string;
  complete: boolean;
  current: boolean;
  timestamp?: string;
}

/**
 * Build the timeline for an order's current status. For terminal branches
 * (`cancelled`/`refunded`) the flow stops at the last reached step and appends
 * the terminal state. `timestamps` optionally maps status → ISO string.
 */
export function buildOrderTimeline(
  current: OrderStatus,
  timestamps: Partial<Record<OrderStatus, string>> = {},
): OrderTimelineStep[] {
  const isTerminal = current === "cancelled" || current === "refunded";

  if (isTerminal) {
    // Reached happy-path steps (those with a timestamp) are complete; then the
    // terminal state is appended as the current step.
    const reached: OrderTimelineStep[] = ORDER_FLOW.map((status) => ({
      status,
      label: ORDER_STATUS_META[status].label,
      complete: Boolean(timestamps[status]),
      current: false,
      timestamp: timestamps[status],
    }));
    reached.push({
      status: current,
      label: ORDER_STATUS_META[current].label,
      complete: true,
      current: true,
      timestamp: timestamps[current],
    });
    return reached;
  }

  const currentIndex = ORDER_FLOW.indexOf(current);
  return ORDER_FLOW.map((status, i) => ({
    status,
    label: ORDER_STATUS_META[status].label,
    complete: i < currentIndex,
    current: i === currentIndex,
    timestamp: timestamps[status],
  }));
}

/** Minimal order line for compact display in cards. */
export interface OrderLinePreview {
  title: string;
  imageUrl: string;
  quantity: number;
}

/** UI-facing order summary (maps from the Prisma `Order` in later milestones). */
export interface OrderSummaryItem {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  placedAt: string;
  itemCount: number;
  totalPaisa: number;
  items?: OrderLinePreview[];
}
