import { ShieldCheck } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import type { CartTotals } from "@/domain/cart";
import { cn } from "@/lib/utils";

import { TotalsBreakdown } from "./totals-breakdown";

/**
 * CartSummary — order totals + checkout CTA.
 *
 * Purpose: present the cart breakdown and the primary path to checkout. Pure
 * presentation of a {@link CartTotals} produced by `computeCartTotals`; it never
 * recomputes money. Pass a coupon input (or anything) as `children`.
 *
 * Props: totals · onCheckout · checkoutLabel · disabled · children (e.g. coupon).
 * A11y: labelled region; checkout is the single primary action.
 */
export interface CartSummaryProps extends React.HTMLAttributes<HTMLElement> {
  totals: CartTotals;
  onCheckout?: () => void;
  checkoutLabel?: string;
  disabled?: boolean;
  children?: React.ReactNode;
}

const CartSummary = React.forwardRef<HTMLElement, CartSummaryProps>(
  ({ totals, onCheckout, checkoutLabel = "Proceed to checkout", disabled, children, className, ...props }, ref) => {
    return (
      <section
        ref={ref}
        aria-label="Order summary"
        className={cn("flex flex-col gap-4 rounded-xl border bg-card p-5", className)}
        {...props}
      >
        <h2 className="text-base font-semibold">Order summary</h2>

        {children}

        <TotalsBreakdown totals={totals} />

        <Button
          fullWidth
          size="lg"
          onClick={onCheckout}
          disabled={disabled || totals.itemCount === 0}
        >
          {checkoutLabel}
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="size-3.5" aria-hidden="true" />
          Secure checkout · Cash on delivery available
        </p>
      </section>
    );
  },
);
CartSummary.displayName = "CartSummary";

export { CartSummary };
