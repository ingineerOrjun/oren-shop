import Image from "next/image";
import Link from "next/link";
import * as React from "react";

import { Button } from "@/components/ui/button";
import type { OrderSummaryItem } from "@/domain/order";
import { formatNPR } from "@/lib/money";
import { cn } from "@/lib/utils";

import { StatusBadge } from "./status-badge";

/**
 * OrderCard — order summary row for the account order history.
 *
 * Purpose: at-a-glance order (number, date, status, items, total) with a link to
 * the full order. Consumes `OrderSummaryItem` + `formatNPR` (no local money math).
 *
 * Props: order · href (order detail link). A11y: labelled region; status via
 *   StatusBadge; total is tabular; the CTA is a real link.
 */
export interface OrderCardProps extends React.HTMLAttributes<HTMLDivElement> {
  order: OrderSummaryItem;
  href?: string;
}

const OrderCard = React.forwardRef<HTMLDivElement, OrderCardProps>(
  ({ order, href, className, ...props }, ref) => {
    const detailHref = href ?? `/account/orders/${order.id}`;
    return (
      <div
        ref={ref}
        className={cn("flex flex-col gap-3 rounded-xl border bg-card p-4", className)}
        {...props}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">#{order.orderNumber}</span>
            <StatusBadge status={order.status} />
          </div>
          <span className="text-xs text-muted-foreground">{order.placedAt}</span>
        </div>

        {order.items && order.items.length > 0 && (
          <div className="flex items-center gap-2">
            {order.items.slice(0, 4).map((item, i) => (
              <div
                key={i}
                className="relative size-12 shrink-0 overflow-hidden rounded-md border bg-muted"
              >
                <Image src={item.imageUrl} alt="" fill sizes="48px" className="object-cover" />
              </div>
            ))}
            {order.itemCount > 4 && (
              <span className="text-xs text-muted-foreground">+{order.itemCount - 4}</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
            <span className="mx-1.5">·</span>
            <span className="font-semibold text-foreground tabular-nums">
              {formatNPR(order.totalPaisa)}
            </span>
          </span>
          <Button asChild variant="outline" size="sm">
            <Link href={detailHref}>View order</Link>
          </Button>
        </div>
      </div>
    );
  },
);
OrderCard.displayName = "OrderCard";

export { OrderCard };
