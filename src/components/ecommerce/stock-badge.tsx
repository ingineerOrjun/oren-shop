import * as React from "react";

import { Badge } from "@/components/ui/badge";

/**
 * StockBadge — availability status.
 *
 * Purpose: communicate stock at a glance and nudge urgency ("Only 2 left").
 * Domain wrapper over Badge so stock semantics live in one place.
 *
 * Props: inStock · stockCount? · lowStockThreshold (default 5). A11y: text
 *   conveys status (never color alone); low stock uses the warning variant.
 */
export interface StockBadgeProps {
  inStock: boolean;
  stockCount?: number;
  lowStockThreshold?: number;
  className?: string;
}

export function StockBadge({
  inStock,
  stockCount,
  lowStockThreshold = 5,
  className,
}: StockBadgeProps) {
  if (!inStock || stockCount === 0) {
    return (
      <Badge variant="error" className={className}>
        Sold out
      </Badge>
    );
  }

  if (typeof stockCount === "number" && stockCount <= lowStockThreshold) {
    return (
      <Badge variant="warning" className={className}>
        Only {stockCount} left
      </Badge>
    );
  }

  return (
    <Badge variant="success" className={className}>
      In stock
    </Badge>
  );
}
