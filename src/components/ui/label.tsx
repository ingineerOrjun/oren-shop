import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Label — form control label.
 *
 * Purpose: consistently styled `<label>` associated with a control via `htmlFor`.
 * Works with native inputs and Radix controls (which forward their id).
 * A11y: renders a real <label>; pair with a control's id. Add `required` to show
 *   a non-color-only required marker.
 */
export interface LabelProps extends React.ComponentPropsWithoutRef<"label"> {
  required?: boolean;
}

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, children, required, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(
        "text-sm font-medium leading-none text-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-60",
        className,
      )}
      {...props}
    >
      {children}
      {required && (
        <span className="ml-0.5 text-destructive" aria-hidden="true">
          *
        </span>
      )}
    </label>
  ),
);
Label.displayName = "Label";

export { Label };
