"use client";

import Link from "next/link";
import * as React from "react";

import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { formatNPR } from "@/lib/money";

import { useCart } from "../client/cart-context";
import { CartLines } from "./cart-lines";
import { CheckoutButton } from "./checkout-button";
import { EmptyCart } from "./empty-cart";

/**
 * CartDrawer — the mini-cart, mounted once at the app root and controlled by
 * cart context (opens on add-to-cart or via the header trigger). Shows the
 * editable lines and the subtotal; shipping/taxes are finalized at checkout
 * (deliberately not shown as a final total here). Built on the accessible Sheet
 * (focus trap, Esc, labelled title).
 */
export function CartDrawer() {
  const { isOpen, closeCart, lines, totals, itemCount } = useCart();
  const empty = lines.length === 0;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-md" aria-label="Shopping cart">
        <div className="flex h-full flex-col">
          <header className="border-b px-5 py-4">
            <SheetTitle>
              Your cart
              {itemCount > 0 && <span className="ml-1 font-normal text-muted-foreground">({itemCount})</span>}
            </SheetTitle>
            <SheetDescription className="sr-only">
              Review the items in your cart and proceed to checkout.
            </SheetDescription>
          </header>

          {empty ? (
            <div className="flex flex-1 items-center overflow-y-auto">
              <EmptyCart onContinue={closeCart} />
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto px-5">
                <CartLines />
              </div>

              <footer className="space-y-3 border-t px-5 py-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Subtotal</span>
                  <span className="font-semibold tabular-nums">{formatNPR(totals.subtotalPaisa)}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Shipping &amp; taxes calculated at checkout.
                </p>
                <CheckoutButton />
                <Link
                  href="/cart"
                  onClick={closeCart}
                  className="block rounded-md py-1 text-center text-sm font-medium text-brand-text underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  View full cart
                </Link>
              </footer>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
