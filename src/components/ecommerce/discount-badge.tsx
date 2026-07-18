import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { discountPercent } from "@/lib/money";

/**
 * DiscountBadge — percent-off pill for sale items.
 *
 * Purpose: highlight savings on cards and product pages. Renders nothing when
 * there is no positive discount, so callers can drop it in unconditionally.
 *
 * Props: originalPaisa · currentPaisa. A11y: text label ("-25%"); the badge
 *   itself is not the only place the sale price appears (see PriceDisplay).
 */
export interface DiscountBadgeProps {
  originalPaisa: number;
  currentPaisa: number;
  className?: string;
}

export function DiscountBadge({ originalPaisa, currentPaisa, className }: DiscountBadgeProps) {
  const percent = discountPercent(originalPaisa, currentPaisa);
  if (percent <= 0) return null;

  return (
    <Badge variant="error" className={className}>
      -{percent}%
    </Badge>
  );
}
