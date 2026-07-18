import { Check } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * CheckoutStepper — progress through the checkout steps.
 *
 * Purpose: show where the user is (Address → Delivery → Payment → Review) and
 * what's done. Presentation only; the parent owns step state and navigation.
 *
 * Props: steps (labels) · current (0-based index). A11y: an ordered list with
 *   aria-label; the active step carries aria-current="step"; completed steps are
 *   marked with a check (not colour alone). Responsive: labels hide on mobile,
 *   leaving numbered dots.
 */
export interface CheckoutStepperProps extends React.HTMLAttributes<HTMLElement> {
  steps: string[];
  current: number;
}

const CheckoutStepper = React.forwardRef<HTMLElement, CheckoutStepperProps>(
  ({ steps, current, className, ...props }, ref) => {
    return (
      <nav ref={ref} aria-label="Checkout progress" className={className} {...props}>
        <ol className="flex items-center">
          {steps.map((label, i) => {
            const complete = i < current;
            const active = i === current;
            const isLast = i === steps.length - 1;
            return (
              <li
                key={label}
                className={cn("flex items-center", !isLast && "flex-1")}
                aria-current={active ? "step" : undefined}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold",
                      complete && "border-primary bg-primary text-primary-foreground",
                      active && "border-primary text-brand-text",
                      !complete && !active && "border-border text-muted-foreground",
                    )}
                  >
                    {complete ? <Check className="size-4" aria-hidden="true" /> : i + 1}
                  </span>
                  <span
                    className={cn(
                      "hidden text-sm font-medium sm:inline",
                      active ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {label}
                  </span>
                </span>
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className={cn("mx-2 h-px flex-1", complete ? "bg-primary" : "bg-border")}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  },
);
CheckoutStepper.displayName = "CheckoutStepper";

export { CheckoutStepper };
