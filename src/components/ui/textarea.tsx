import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Textarea — multi-line text field.
 *
 * Purpose: longer free text (review body, address notes). Same token styling as
 * Input; vertical resize only. Invalid state via `aria-invalid` (from <Field>).
 * States: rest · focus · invalid · disabled. A11y: native <textarea> + label.
 */
export type TextareaProps = React.ComponentPropsWithoutRef<"textarea">;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, rows = 4, ...props }, ref) => (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(
        "flex min-h-20 w-full resize-y rounded-[10px] border border-input bg-background px-3 py-2 text-base outline-none transition-colors",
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
Textarea.displayName = "Textarea";

export { Textarea };
