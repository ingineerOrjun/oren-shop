import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Stack — one-dimensional flex layout with a consistent gap.
 *
 * Purpose: replace ad-hoc `flex flex-col gap-*` with a typed primitive so
 * spacing between stacked elements stays on the token scale. Vertical by
 * default; set `direction="row"` for horizontal.
 *
 * Variants: direction (col|row) · gap (none|xs|sm|md|lg|xl) · align · justify
 *   · wrap. States: structural. A11y: neutral <div>; use `asChild` to render a
 *   semantic list/nav when the stack represents one.
 */
const stackVariants = cva("flex", {
  variants: {
    direction: { col: "flex-col", row: "flex-row" },
    gap: {
      none: "gap-0",
      xs: "gap-1", // 4px
      sm: "gap-2", // 8px
      md: "gap-4", // 16px
      lg: "gap-6", // 24px
      xl: "gap-8", // 32px
    },
    align: {
      start: "items-start",
      center: "items-center",
      end: "items-end",
      stretch: "items-stretch",
      baseline: "items-baseline",
    },
    justify: {
      start: "justify-start",
      center: "justify-center",
      end: "justify-end",
      between: "justify-between",
      around: "justify-around",
    },
    wrap: { true: "flex-wrap", false: "" },
  },
  defaultVariants: {
    direction: "col",
    gap: "md",
    align: "stretch",
    justify: "start",
    wrap: false,
  },
});

export interface StackProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof stackVariants> {
  asChild?: boolean;
}

const Stack = React.forwardRef<HTMLDivElement, StackProps>(
  ({ className, direction, gap, align, justify, wrap, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "div";
    return (
      <Comp
        ref={ref}
        className={cn(stackVariants({ direction, gap, align, justify, wrap }), className)}
        {...props}
      />
    );
  },
);
Stack.displayName = "Stack";

export { Stack, stackVariants };
