import { Loader2 } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Spinner — indeterminate loading indicator.
 *
 * Purpose: signal in-progress work (button loading, inline fetches).
 * Props: size (sm|md|lg) · label (accessible name). A11y: role="status" with an
 *   accessible label; the icon is decorative. Respects reduced-motion.
 */
const SIZES = { sm: "size-4", md: "size-6", lg: "size-8" } as const;

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: keyof typeof SIZES;
  label?: string;
}

const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(
  ({ className, size = "md", label = "Loading", ...props }, ref) => (
    <span
      ref={ref}
      role="status"
      className={cn("inline-flex text-muted-foreground", className)}
      {...props}
    >
      <Loader2
        className={cn("animate-spin motion-reduce:animate-none", SIZES[size])}
        aria-hidden="true"
      />
      <span className="sr-only">{label}</span>
    </span>
  ),
);
Spinner.displayName = "Spinner";

export { Spinner };
