import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_META, type OrderStatus } from "@/domain/order";

/**
 * StatusBadge — order status pill.
 *
 * Purpose: render an order's status with a consistent label + tone. Consumes
 * `ORDER_STATUS_META` (single source of truth) so status presentation never
 * diverges between cards, lists, and detail pages.
 *
 * Props: status. A11y: text conveys status (not colour alone).
 */
export interface StatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const meta = ORDER_STATUS_META[status];
  return (
    <Badge variant={meta.tone} className={className}>
      {meta.label}
    </Badge>
  );
}
