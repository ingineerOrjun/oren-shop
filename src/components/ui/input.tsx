import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Input — single-line text field.
 *
 * Purpose: the base text input for all forms. Styled from tokens; invalid state
 * is driven by `aria-invalid` (set automatically by <Field>).
 *
 * States: rest · focus (ring) · invalid (destructive border, via aria-invalid)
 *   · disabled. A11y: native <input>; associate a <label> via id/htmlFor.
 * Note: 16px text on mobile (md:text-sm) prevents iOS zoom-on-focus.
 */
export type InputProps = React.ComponentPropsWithoutRef<"input">;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-10 w-full rounded-[10px] border border-input bg-background px-3 py-2 text-base outline-none transition-colors",
        "placeholder:text-muted-foreground",
        "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40",
        "disabled:cursor-not-allowed disabled:opacity-60",
        "aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:ring-destructive/30",
        "md:text-sm",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export { Input };
