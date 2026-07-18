import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Grid — responsive CSS grid primitive.
 *
 * Purpose: consistent multi-column layouts (product grids, feature rows)
 * without scattering `grid-cols-*` across pages. Column counts are mobile-first
 * and can step up per breakpoint via `sm`/`md`/`lg`/`xl`.
 *
 * Props: cols (base 1–6|12) · sm/md/lg/xl (column count at that breakpoint)
 *   · gap (none|sm|md|lg|xl). States: structural. A11y: neutral <div>; use
 *   `asChild` for a semantic element. Class names are enumerated statically so
 *   Tailwind always generates them.
 */
type ColCount = 1 | 2 | 3 | 4 | 5 | 6 | 12;

const BASE_COLS: Record<ColCount, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-6",
  12: "grid-cols-12",
};
const SM_COLS: Record<ColCount, string> = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
  5: "sm:grid-cols-5",
  6: "sm:grid-cols-6",
  12: "sm:grid-cols-12",
};
const MD_COLS: Record<ColCount, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  5: "md:grid-cols-5",
  6: "md:grid-cols-6",
  12: "md:grid-cols-12",
};
const LG_COLS: Record<ColCount, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
  12: "lg:grid-cols-12",
};
const XL_COLS: Record<ColCount, string> = {
  1: "xl:grid-cols-1",
  2: "xl:grid-cols-2",
  3: "xl:grid-cols-3",
  4: "xl:grid-cols-4",
  5: "xl:grid-cols-5",
  6: "xl:grid-cols-6",
  12: "xl:grid-cols-12",
};

const gridVariants = cva("grid", {
  variants: {
    gap: {
      none: "gap-0",
      sm: "gap-2", // 8px
      md: "gap-4", // 16px
      lg: "gap-6", // 24px
      xl: "gap-8", // 32px
    },
  },
  defaultVariants: { gap: "md" },
});

export interface GridProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof gridVariants> {
  cols?: ColCount;
  sm?: ColCount;
  md?: ColCount;
  lg?: ColCount;
  xl?: ColCount;
  asChild?: boolean;
}

const Grid = React.forwardRef<HTMLDivElement, GridProps>(
  ({ className, gap, cols = 1, sm, md, lg, xl, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "div";
    return (
      <Comp
        ref={ref}
        className={cn(
          gridVariants({ gap }),
          BASE_COLS[cols],
          sm && SM_COLS[sm],
          md && MD_COLS[md],
          lg && LG_COLS[lg],
          xl && XL_COLS[xl],
          className,
        )}
        {...props}
      />
    );
  },
);
Grid.displayName = "Grid";

export { Grid, gridVariants };
