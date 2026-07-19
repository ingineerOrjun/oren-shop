"use client";

import * as React from "react";

import { CartItem } from "@/components/checkout/cart-item";

import { useCart } from "../client/cart-context";

/**
 * CartLines — the editable list of cart lines, wired to cart context.
 *
 * Reuses the design-system {@link CartItem} (image, title, variant, price,
 * quantity stepper, remove) and connects its callbacks to optimistic context
 * mutations. Keyed by `variantId` so a line stays stable across the
 * optimistic→authoritative id swap. Rendered in both the drawer and the page.
 */
export function CartLines() {
  const { lines, updateQuantity, removeItem } = useCart();

  return (
    <ul className="divide-y" aria-label="Cart items">
      {lines.map((line) => (
        <li key={line.variantId ?? line.id}>
          <CartItem
            line={line}
            onQuantityChange={(q) => line.variantId && updateQuantity(line.variantId, q)}
            onRemove={() => line.variantId && removeItem(line.variantId)}
          />
        </li>
      ))}
    </ul>
  );
}
