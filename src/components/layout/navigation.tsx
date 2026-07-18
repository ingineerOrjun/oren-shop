import Link from "next/link";
import * as React from "react";

import { cn } from "@/lib/utils";

import type { NavItem } from "./nav-types";

/**
 * Navigation — primary link list, reused horizontally (header) and vertically
 * (mobile drawer).
 *
 * Purpose: one source of truth for rendering nav links with active state.
 * Props: items (NavItem[]) · currentPath (marks the active link) · orientation
 *   · label (accessible name). A11y: <nav aria-label> + list; active link gets
 *   aria-current="page". Responsive: caller chooses orientation per context.
 */
export interface NavigationProps extends React.ComponentPropsWithoutRef<"nav"> {
  items: NavItem[];
  currentPath?: string;
  orientation?: "horizontal" | "vertical";
  label?: string;
}

const Navigation = React.forwardRef<HTMLElement, NavigationProps>(
  ({ items, currentPath, orientation = "horizontal", label = "Main", className, ...props }, ref) => {
    return (
      <nav ref={ref} aria-label={label} className={className} {...props}>
        <ul
          className={cn(
            "flex",
            orientation === "horizontal"
              ? "flex-row items-center gap-1"
              : "flex-col gap-1",
          )}
        >
          {items.map((item) => {
            const active = currentPath === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    "hover:bg-accent hover:text-accent-foreground",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active ? "text-brand-text" : "text-foreground/80",
                    orientation === "vertical" && "text-base",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  },
);
Navigation.displayName = "Navigation";

export { Navigation };
