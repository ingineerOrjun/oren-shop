import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";
import { discountPercent, formatNPR } from "@/lib/money";

/**
 * PriceDisplay — render a product price consistently (paisa → NPR).
 *
 * Purpose: single source of truth for how money looks. Shows the current price,
 * the struck-through compare-at price when on sale, and (optionally) the percent
 * off. Numerals are tabular so prices never jitter in lists.
 *
 * Props: priceInPaisa · compareAtPaisa? · size (sm|md|lg) · showDiscountPercent.
 * A11y: a visually-hidden phrase announces "Now Rs X, was Rs Y" so screen-reader
 *   users get the sale context that sighted users get from the struck price.
 */
const priceVariants = cva("font-bold tabular-nums text-foreground", {
  variants: {
    size: {
      sm: "text-base",
      md: "text-xl",
      lg: "text-2xl md:text-[32px]",
    },
  },
  defaultVariants: { size: "md" },
});

export interface PriceDisplayProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children">,
    VariantProps<typeof priceVariants> {
  priceInPaisa: number;
  compareAtPaisa?: number | null;
  showDiscountPercent?: boolean;
}

const PriceDisplay = React.forwardRef<HTMLDivElement, PriceDisplayProps>(
  ({ priceInPaisa, compareAtPaisa, size, showDiscountPercent = false, className, ...props }, ref) => {
    const onSale =
      typeof compareAtPaisa === "number" && compareAtPaisa > priceInPaisa;
    const percent = onSale ? discountPercent(compareAtPaisa!, priceInPaisa) : 0;

    return (
      <div ref={ref} className={cn("flex flex-wrap items-baseline gap-2", className)} {...props}>
        <span className={cn(priceVariants({ size }))}>{formatNPR(priceInPaisa)}</span>
        {onSale && (
          <>
            <span className="text-sm font-medium text-muted-foreground line-through tabular-nums">
              {formatNPR(compareAtPaisa!)}
            </span>
            {showDiscountPercent && percent > 0 && (
              <span className="text-sm font-semibold text-brand-text">-{percent}%</span>
            )}
            <span className="sr-only">
              Now {formatNPR(priceInPaisa)}, was {formatNPR(compareAtPaisa!)}
            </span>
          </>
        )}
      </div>
    );
  },
);
PriceDisplay.displayName = "PriceDisplay";

export { PriceDisplay };
