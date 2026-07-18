"use client";

import { ShoppingCart } from "lucide-react";
import * as React from "react";

import { Button, type ButtonProps } from "@/components/ui/button";

/**
 * AddToCartButton — primary purchase action.
 *
 * Purpose: add the current product/variant to the cart with clear pending and
 * unavailable states. If `onAddToCart` returns a promise, the button manages its
 * own loading state; side effects (toast, drawer) stay with the caller.
 *
 * Props: onAddToCart · inStock (default true) · everything Button accepts.
 * States: idle · loading (async) · disabled/out-of-stock ("Sold out").
 * A11y: real <button>; out-of-stock is communicated by label + disabled.
 */
export interface AddToCartButtonProps
  extends Omit<ButtonProps, "loading" | "onClick" | "children"> {
  onAddToCart?: () => void | Promise<void>;
  inStock?: boolean;
  children?: React.ReactNode;
}

export function AddToCartButton({
  onAddToCart,
  inStock = true,
  disabled,
  children,
  ...props
}: AddToCartButtonProps) {
  const [pending, setPending] = React.useState(false);

  const handleClick = async () => {
    if (!onAddToCart) return;
    try {
      setPending(true);
      await onAddToCart();
    } finally {
      setPending(false);
    }
  };

  const soldOut = !inStock;

  return (
    <Button
      {...props}
      loading={pending}
      disabled={disabled || soldOut}
      onClick={handleClick}
    >
      {!pending && <ShoppingCart aria-hidden="true" />}
      {soldOut ? "Sold out" : (children ?? "Add to cart")}
    </Button>
  );
}
