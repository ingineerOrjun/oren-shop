import { AlertCircle } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * ErrorState — recoverable error placeholder.
 *
 * Purpose: explain what went wrong and offer a way forward (retry/back) — never
 * a dead end. Use `variant="page"` for full-page (500/404) and "inline" for a
 * failed section.
 * Props: title · description · action (e.g. retry). A11y: role="alert" so the
 *   failure is announced; icon decorative.
 */
export interface ErrorStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  variant?: "inline" | "page";
}

const ErrorState = React.forwardRef<HTMLDivElement, ErrorStateProps>(
  (
    {
      className,
      title = "Something went wrong",
      description = "An unexpected error occurred. Please try again.",
      action,
      variant = "inline",
      ...props
    },
    ref,
  ) => (
    <div
      ref={ref}
      role="alert"
      className={cn(
        "mx-auto flex max-w-sm flex-col items-center justify-center gap-3 px-4 text-center",
        variant === "page" ? "py-24" : "py-12",
        className,
      )}
      {...props}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertCircle className="size-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  ),
);
ErrorState.displayName = "ErrorState";

export { ErrorState };
