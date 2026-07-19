"use client";

import { ShieldCheck } from "lucide-react";
import * as React from "react";

import { formatNPR } from "@/lib/money";

import { useCart } from "../client/cart-context";
import { CheckoutButton } from "./checkout-button";
import { CouponField } from "./coupon-field";

/**
 * CartSummaryPanel — the cart page's order summary.
 *
 * Shows the subtotal (single source of truth: `computeCartTotals` via context)
 * and the coupon + checkout affordances. Shipping and taxes are intentionally
 * deferred to checkout (B2), where address + method are known — so this shows a
 * subtotal, not a misleading "free shipping / final total". Trust line reinforces
 * COD availability.
 */
export function CartSummaryPanel() {
  const { totals } = useCart();

  return (
    <section
      aria-label="Order summary"
      className="flex flex-col gap-4 rounded-xl border bg-card p-5"
    >
      <h2 className="text-base font-semibold">Order summary</h2>

      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          Subtotal ({totals.itemCount} {totals.itemCount === 1 ? "item" : "items"})
        </span>
        <span className="font-semibold tabular-nums">{formatNPR(totals.subtotalPaisa)}</span>
      </div>

      <p className="text-xs text-muted-foreground">Shipping &amp; taxes calculated at checkout.</p>

      <CouponField />

      <CheckoutButton />

      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        Secure checkout · Cash on delivery available
      </p>
    </section>
  );
}
