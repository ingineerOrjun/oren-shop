import { Check } from "lucide-react";
import * as React from "react";

import type { OrderTimelineStep } from "@/domain/order";
import { cn } from "@/lib/utils";

/**
 * Timeline — vertical order-status trail.
 *
 * Purpose: show an order's progression (Placed → … → Delivered, or a terminal
 * Cancelled/Refunded). Presentation only; steps come from `buildOrderTimeline`
 * (single source of truth).
 *
 * Props: steps (OrderTimelineStep[]). A11y: an ordered list; the active step
 *   carries aria-current="step"; completed nodes show a check (not colour alone).
 */
export interface TimelineProps extends React.HTMLAttributes<HTMLOListElement> {
  steps: OrderTimelineStep[];
}

const Timeline = React.forwardRef<HTMLOListElement, TimelineProps>(
  ({ steps, className, ...props }, ref) => {
    return (
      <ol ref={ref} className={cn("flex flex-col", className)} {...props}>
        {steps.map((step, i) => {
          const isLast = i === steps.length - 1;
          const active = step.current;
          const done = step.complete && !active;
          return (
            <li
              key={step.status}
              aria-current={active ? "step" : undefined}
              className="flex gap-3"
            >
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                    done && "border-primary bg-primary text-primary-foreground",
                    active && "border-primary text-brand-text",
                    !done && !active && "border-border text-muted-foreground",
                  )}
                >
                  {done ? <Check className="size-4" aria-hidden="true" /> : i + 1}
                </span>
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className={cn("my-1 w-px flex-1", done ? "bg-primary" : "bg-border")}
                  />
                )}
              </div>
              <div className={cn("pb-6", isLast && "pb-0")}>
                <p
                  className={cn(
                    "text-sm font-medium",
                    active ? "text-foreground" : done ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {step.label}
                </p>
                {step.timestamp && (
                  <p className="text-xs text-muted-foreground">{step.timestamp}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    );
  },
);
Timeline.displayName = "Timeline";

export { Timeline };
