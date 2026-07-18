import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * EmptyState — friendly "nothing here yet" placeholder.
 *
 * Purpose: guide users when a list/search/cart is empty, with one clear next
 * action. Encouraging, not a dead end.
 * Props: icon · title · description · action (CTA node). A11y: heading + text;
 *   the icon is decorative. Responsive: centered, capped width.
 */
export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ className, icon: Icon = Inbox, title, description, action, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "mx-auto flex max-w-sm flex-col items-center justify-center gap-3 px-4 py-12 text-center",
        className,
      )}
      {...props}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="size-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  ),
);
EmptyState.displayName = "EmptyState";

export { EmptyState };
