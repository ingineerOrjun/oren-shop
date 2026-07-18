"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import type * as React from "react";

/**
 * Toaster — transient notification host (sonner), themed to our tokens.
 *
 * Purpose: fire-and-forget feedback from anywhere via `toast(...)`. Mount once
 * in the root layout. sonner handles queueing, timers, swipe-dismiss, and
 * aria-live announcements. Follows the current light/dark theme.
 */
export function Toaster(props: ToasterProps) {
  const { resolvedTheme } = useTheme();

  return (
    <Sonner
      theme={(resolvedTheme as ToasterProps["theme"]) ?? "system"}
      className="toaster group"
      position="top-right"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
}

export { toast } from "sonner";
