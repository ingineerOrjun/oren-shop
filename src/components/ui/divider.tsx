import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Divider — visual/semantic separator.
 *
 * Purpose: separate content groups with a hairline in the border token, with an
 * optional centered label (e.g. "or"). Horizontal by default; vertical for
 * toolbars/inline groups.
 *
 * Props: orientation (horizontal|vertical) · label (ReactNode, horizontal only)
 *   · decorative (default true → hidden from a11y tree; false → role="separator").
 * A11y: decorative dividers are `aria-hidden`; semantic ones expose
 *   role="separator" + aria-orientation. Labeled dividers read their label; the
 *   lines are decorative. Responsive: full-width horizontal / full-height vertical.
 */
export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  label?: React.ReactNode;
  decorative?: boolean;
}

const Divider = React.forwardRef<HTMLDivElement, DividerProps>(
  ({ className, orientation = "horizontal", label, decorative = true, ...props }, ref) => {
    const a11y = decorative
      ? ({ "aria-hidden": true, role: "none" } as const)
      : ({ role: "separator", "aria-orientation": orientation } as const);

    if (orientation === "vertical") {
      return (
        <div
          ref={ref}
          {...a11y}
          className={cn("w-px self-stretch bg-border", className)}
          {...props}
        />
      );
    }

    if (label != null) {
      return (
        <div
          ref={ref}
          role="separator"
          aria-orientation="horizontal"
          className={cn(
            "flex w-full items-center gap-3 text-sm text-muted-foreground",
            className,
          )}
          {...props}
        >
          <span aria-hidden className="h-px flex-1 bg-border" />
          <span>{label}</span>
          <span aria-hidden className="h-px flex-1 bg-border" />
        </div>
      );
    }

    return (
      <div
        ref={ref}
        {...a11y}
        className={cn("h-px w-full bg-border", className)}
        {...props}
      />
    );
  },
);
Divider.displayName = "Divider";

export { Divider };
