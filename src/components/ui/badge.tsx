import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Badge — small status/label pill.
 *
 * Purpose: compact labels and statuses (Sale, New, order status, counts).
 * Variants: neutral · brand · success · warning · error · info · outline.
 * A11y: non-interactive; conveys meaning via text, never color alone. Use
 *   `asChild` to make it a link/button when it must be interactive.
 * Note: status colors use subtle tinted backgrounds so text keeps AA contrast.
 */
const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold leading-4 whitespace-nowrap",
  {
    variants: {
      variant: {
        neutral: "bg-muted text-foreground",
        brand: "bg-accent text-accent-foreground",
        success:
          "bg-success/10 text-success dark:bg-success/15",
        warning:
          "bg-warning/10 text-warning dark:bg-warning/15",
        error:
          "bg-destructive/10 text-destructive dark:bg-destructive/15",
        info: "bg-info/10 text-info dark:bg-info/15",
        outline: "border border-border text-foreground",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  asChild?: boolean;
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "span";
    return (
      <Comp ref={ref} className={cn(badgeVariants({ variant }), className)} {...props} />
    );
  },
);
Badge.displayName = "Badge";

export { Badge, badgeVariants };
