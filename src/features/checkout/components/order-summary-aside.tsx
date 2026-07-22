"use client";

import Image from "next/image";
import * as React from "react";

import { TotalsBreakdown } from "@/components/checkout/totals-breakdown";
import { computeCartTotals, computeLineTotal, type CartLine } from "@/domain/cart";
import { formatNPR } from "@/lib/money";

import type { ShippingQuote } from "../domain/shipping";

/**
 * OrderSummaryAside — the persistent checkout summary. Shows the line items and,
 * progressively, the money: subtotal only until an address yields a shipping
 * quote, then the full {@link TotalsBreakdown} (reused, single source of truth).
 * Totals always come from `computeCartTotals` — never recomputed here.
 */
export function OrderSummaryAside({ lines, shipping }: { lines: CartLine[]; shipping?: ShippingQuote }) {
  const totals = computeCartTotals(lines, { shippingPaisa: shipping?.feePaisa ?? 0 });

  return (
    <section
      aria-label="Order summary"
      className="flex flex-col gap-4 rounded-xl border bg-card p-5 lg:sticky lg:top-24"
    >
      <h2 className="text-base font-semibold">
        Order summary
        <span className="ml-1 font-normal text-muted-foreground">
          ({totals.itemCount} {totals.itemCount === 1 ? "item" : "items"})
        </span>
      </h2>

      <ul className="flex flex-col divide-y">
        {lines.map((line) => (
          <li key={line.variantId ?? line.id} className="flex items-center gap-3 py-3">
            <div className="relative size-12 shrink-0 overflow-hidden rounded-md border bg-muted">
              <Image src={line.imageUrl} alt="" fill sizes="48px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 text-sm font-medium">{line.title}</p>
              <p className="text-xs text-muted-foreground">
                {line.variantLabel ? `${line.variantLabel} · ` : ""}Qty {line.quantity}
              </p>
            </div>
            <span className="shrink-0 text-sm font-medium tabular-nums">{formatNPR(computeLineTotal(line))}</span>
          </li>
        ))}
      </ul>

      {shipping ? (
        <>
          <TotalsBreakdown totals={totals} />
          <p className="text-xs text-muted-foreground">{shipping.etaLabel}</p>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-semibold tabular-nums">{formatNPR(totals.subtotalPaisa)}</span>
          </div>
          <p className="text-xs text-muted-foreground">Shipping &amp; delivery time calculated from your address.</p>
        </>
      )}
    </section>
  );
}
