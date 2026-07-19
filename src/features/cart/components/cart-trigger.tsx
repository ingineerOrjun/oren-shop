"use client";

import { ShoppingCart } from "lucide-react";
import * as React from "react";

import { useCart } from "../client/cart-context";

/**
 * CartTrigger — the header cart button with a live item-count badge.
 *
 * Opens the mini-cart drawer (the drawer itself is mounted once at the app root
 * and controlled via cart context). Matches the header's other icon actions in
 * size/shape. The badge count is announced in the accessible name so screen
 * readers hear "Cart, 3 items".
 */
export function CartTrigger() {
  const { itemCount, openCart, isReady } = useCart();
  const label = itemCount > 0 ? `Cart, ${itemCount} item${itemCount > 1 ? "s" : ""}` : "Cart";

  return (
    <button
      type="button"
      onClick={() => openCart()}
      aria-label={label}
      aria-haspopup="dialog"
      className="relative inline-flex size-10 items-center justify-center rounded-md text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ShoppingCart className="size-5" />
      {isReady && itemCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-primary-foreground"
        >
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      )}
    </button>
  );
}
