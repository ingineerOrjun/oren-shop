import * as React from "react";

import type { CartTotals } from "@/domain/cart";
import { formatNPR } from "@/lib/money";
import { cn } from "@/lib/utils";

/**
 * TotalsBreakdown — shared presentation of a {@link CartTotals}.
 *
 * Purpose: render subtotal / discount / shipping / tax / total identically in
 * the cart and post-order summaries, so the breakdown lives in one place. Pure
 * presentation — the numbers come from `computeCartTotals` (single source of truth).
 */
function Row({
  label,
  value,
  emphasis,
  tone,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
  tone?: "default" | "success";
}) {
  return (
    <div className={cn("flex items-center justify-between", emphasis ? "text-base font-semibold" : "text-sm")}>
      <span className={emphasis ? "text-foreground" : "text-muted-foreground"}>{label}</span>
      <span className={cn("tabular-nums", tone === "success" && "text-success")}>{value}</span>
    </div>
  );
}

export interface TotalsBreakdownProps {
  totals: CartTotals;
  className?: string;
}

export function TotalsBreakdown({ totals, className }: TotalsBreakdownProps) {
  const { subtotalPaisa, discountPaisa, shippingPaisa, taxPaisa, totalPaisa } = totals;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Row label="Subtotal" value={formatNPR(subtotalPaisa)} />
      {discountPaisa > 0 && (
        <Row label="Discount" value={`-${formatNPR(discountPaisa)}`} tone="success" />
      )}
      <Row label="Shipping" value={shippingPaisa > 0 ? formatNPR(shippingPaisa) : "Free"} />
      {taxPaisa > 0 && <Row label="Tax (VAT)" value={formatNPR(taxPaisa)} />}
      <div className="my-1 h-px bg-border" />
      <Row label="Total" value={formatNPR(totalPaisa)} emphasis />
    </div>
  );
}
