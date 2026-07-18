import { Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";

import { QuantitySelector } from "@/components/ecommerce/quantity-selector";
import { type CartLine, computeLineTotal } from "@/domain/cart";
import { formatNPR } from "@/lib/money";
import { cn } from "@/lib/utils";

/**
 * CartItem — one line in the cart.
 *
 * Purpose: show a cart line (image, title, variant, unit price) with quantity
 * editing and removal. Consumes the `CartLine` domain type and derives the line
 * total via `computeLineTotal` — no local price math.
 *
 * Props: line · onQuantityChange · onRemove. A11y: title links to the PDP;
 *   quantity is the accessible QuantitySelector; remove is a labelled button.
 */
export interface CartItemProps extends React.HTMLAttributes<HTMLDivElement> {
  line: CartLine;
  onQuantityChange?: (quantity: number) => void;
  onRemove?: () => void;
}

const CartItem = React.forwardRef<HTMLDivElement, CartItemProps>(
  ({ line, onQuantityChange, onRemove, className, ...props }, ref) => {
    return (
      <div ref={ref} className={cn("flex gap-3 py-4", className)} {...props}>
        <Link
          href={`/p/${line.slug}`}
          className="relative size-20 shrink-0 overflow-hidden rounded-lg border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Image src={line.imageUrl} alt={line.title} fill sizes="80px" className="object-cover" />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 text-sm font-medium">
              <Link href={`/p/${line.slug}`} className="rounded-sm hover:text-brand-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {line.title}
              </Link>
            </h3>
            <span className="shrink-0 text-sm font-semibold tabular-nums">
              {formatNPR(computeLineTotal(line))}
            </span>
          </div>

          {line.variantLabel && (
            <p className="text-xs text-muted-foreground">{line.variantLabel}</p>
          )}

          <div className="mt-1 flex items-center justify-between">
            <QuantitySelector
              value={line.quantity}
              onValueChange={(q) => onQuantityChange?.(q)}
              min={1}
              max={line.maxQuantity}
              aria-label={`Quantity for ${line.title}`}
            />
            <button
              type="button"
              aria-label={`Remove ${line.title}`}
              onClick={onRemove}
              className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        </div>
      </div>
    );
  },
);
CartItem.displayName = "CartItem";

export { CartItem };
