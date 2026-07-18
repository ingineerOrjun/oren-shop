import { Star } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Rating — read-only star rating with fractional fill.
 *
 * Purpose: display an average rating (and optional review count) on cards and
 * product pages. Supports fractional values (e.g. 4.3 stars) via a clipped
 * overlay of filled stars.
 *
 * Props: value (0–5) · count? · size (sm|md) · showValue. A11y: exposed as a
 *   single `role="img"` with an aria-label like "Rated 4.3 out of 5 (128
 *   reviews)"; the individual star icons are decorative. Interactive rating
 *   (review form) is a separate control built in the reviews feature.
 */
const SIZES = { sm: "size-3.5", md: "size-4" } as const;

export interface RatingProps extends React.HTMLAttributes<HTMLSpanElement> {
  value: number;
  count?: number;
  size?: keyof typeof SIZES;
  showValue?: boolean;
}

const Rating = React.forwardRef<HTMLSpanElement, RatingProps>(
  ({ value, count, size = "md", showValue = false, className, ...props }, ref) => {
    const clamped = Math.max(0, Math.min(5, value));
    const pct = (clamped / 5) * 100;
    const starCls = SIZES[size];

    const label =
      `Rated ${clamped.toFixed(1)} out of 5` +
      (typeof count === "number" ? ` (${count} ${count === 1 ? "review" : "reviews"})` : "");

    return (
      <span
        ref={ref}
        role="img"
        aria-label={label}
        className={cn("inline-flex items-center gap-1.5", className)}
        {...props}
      >
        <span className="relative inline-flex" aria-hidden="true">
          {/* Empty base */}
          <span className="flex text-muted-foreground/40">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className={starCls} />
            ))}
          </span>
          {/* Filled overlay, clipped to the rating */}
          <span
            className="absolute inset-0 flex overflow-hidden text-warning"
            style={{ width: `${pct}%` }}
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className={cn(starCls, "shrink-0 fill-current")} />
            ))}
          </span>
        </span>
        {showValue && (
          <span aria-hidden="true" className="text-sm font-medium tabular-nums text-muted-foreground">
            {clamped.toFixed(1)}
            {typeof count === "number" && ` (${count})`}
          </span>
        )}
      </span>
    );
  },
);
Rating.displayName = "Rating";

export { Rating };
