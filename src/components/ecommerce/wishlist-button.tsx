"use client";

import { Heart } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * WishlistButton — save/unsave toggle.
 *
 * Purpose: add or remove a product from the wishlist with an optimistic heart.
 * Controlled via `active`.
 *
 * Props: active · onToggle(next) · size (sm|md) · className.
 * States: inactive · active (filled brand heart) · hover/focus.
 * A11y: a toggle button with aria-pressed and a state-specific aria-label; the
 *   icon is decorative. Sits over product media, so it has its own hit area.
 */
const SIZES = { sm: "size-8", md: "size-10" } as const;

export interface WishlistButtonProps {
  active: boolean;
  onToggle?: (next: boolean) => void;
  size?: keyof typeof SIZES;
  className?: string;
}

export function WishlistButton({ active, onToggle, size = "md", className }: WishlistButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      onClick={() => onToggle?.(!active)}
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-background/80 text-foreground shadow-sm backdrop-blur transition-colors",
        "hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        SIZES[size],
        className,
      )}
    >
      <Heart
        aria-hidden="true"
        className={cn(
          "size-4 transition-colors",
          active ? "fill-brand text-brand" : "text-foreground",
        )}
      />
    </button>
  );
}
