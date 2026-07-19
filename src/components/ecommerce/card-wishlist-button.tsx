"use client";

import * as React from "react";

import { toast } from "@/components/ui/toaster";

import { WishlistButton } from "./wishlist-button";

/**
 * CardWishlistButton — self-contained wishlist toggle for a product card.
 *
 * An isolated client island so the ProductCard (and the grids that use it) stay
 * server components — only this tiny button hydrates, not the whole grid.
 * Interim behavior until accounts land (M3): prompts sign-in.
 */
export function CardWishlistButton({ className }: { className?: string }) {
  const [active, setActive] = React.useState(false);
  return (
    <WishlistButton
      active={active}
      onToggle={(next) => {
        setActive(next);
        if (next) toast("Sign in to save items to your wishlist");
      }}
      size="sm"
      className={className}
    />
  );
}
