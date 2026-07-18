import Image from "next/image";
import * as React from "react";

import type { CartLine, CartTotals } from "@/domain/cart";
import { computeLineTotal } from "@/domain/cart";
import { formatNPR } from "@/lib/money";
import { cn } from "@/lib/utils";

import { TotalsBreakdown } from "./totals-breakdown";

/**
 * OrderSummary — read-only order recap (review step / confirmation).
 *
 * Purpose: show the ordered lines and the totals breakdown after (or just
 * before) placing an order. Reuses {@link TotalsBreakdown} so the money
 * presentation is never duplicated. Read-only — no quantity/remove controls.
 *
 * Props: lines · totals · paymentLabel. A11y: labelled region; compact line list.
 */
export interface OrderSummaryProps extends React.HTMLAttributes<HTMLElement> {
  lines: CartLine[];
  totals: CartTotals;
  paymentLabel?: string;
}

const OrderSummary = React.forwardRef<HTMLElement, OrderSummaryProps>(
  ({ lines, totals, paymentLabel, className, ...props }, ref) => {
    return (
      <section
        ref={ref}
        aria-label="Order summary"
        className={cn("flex flex-col gap-4 rounded-xl border bg-card p-5", className)}
        {...props}
      >
        <h2 className="text-base font-semibold">
          Order summary
          <span className="ml-1 font-normal text-muted-foreground">
            ({totals.itemCount} {totals.itemCount === 1 ? "item" : "items"})
          </span>
        </h2>

        <ul className="flex flex-col divide-y">
          {lines.map((line) => (
            <li key={line.id} className="flex items-center gap-3 py-3">
              <div className="relative size-12 shrink-0 overflow-hidden rounded-md border bg-muted">
                <Image src={line.imageUrl} alt="" fill sizes="48px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-1 text-sm font-medium">{line.title}</p>
                <p className="text-xs text-muted-foreground">
                  {line.variantLabel ? `${line.variantLabel} · ` : ""}Qty {line.quantity}
                </p>
              </div>
              <span className="shrink-0 text-sm font-medium tabular-nums">
                {formatNPR(computeLineTotal(line))}
              </span>
            </li>
          ))}
        </ul>

        <TotalsBreakdown totals={totals} />

        {paymentLabel && (
          <p className="text-sm text-muted-foreground">
            Payment: <span className="font-medium text-foreground">{paymentLabel}</span>
          </p>
        )}
      </section>
    );
  },
);
OrderSummary.displayName = "OrderSummary";

export { OrderSummary };
