import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Skeleton — loading placeholder.
 *
 * Purpose: reserve exact layout space while async content loads, preventing CLS.
 * Match the shape/size of the eventual content.
 * A11y: decorative (aria-hidden) — announce loading at a higher level with
 *   aria-busy. Respects reduced-motion (pulse disabled).
 */
export type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-md bg-muted motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  ),
);
Skeleton.displayName = "Skeleton";

export { Skeleton };
