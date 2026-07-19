"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { track } from "@/features/analytics";

import { useCart } from "../client/cart-context";
import { CartLines } from "./cart-lines";
import { CartSummaryPanel } from "./cart-summary-panel";
import { EmptyCart } from "./empty-cart";

/** Skeleton shown until the initial cart fetch resolves (avoids a flash of empty). */
function CartSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]" aria-hidden="true">
      <ul className="divide-y">
        {[0, 1, 2].map((i) => (
          <li key={i} className="flex gap-3 py-4">
            <div className="size-20 shrink-0 animate-pulse rounded-lg bg-muted" />
            <div className="flex flex-1 flex-col gap-2 py-1">
              <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
              <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
              <div className="mt-auto h-9 w-28 animate-pulse rounded bg-muted" />
            </div>
          </li>
        ))}
      </ul>
      <div className="h-64 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

/**
 * CartPageContent — the client body of `/cart`.
 *
 * Renders a load skeleton, the empty state, or the two-column cart (editable
 * lines + summary). Fires `cart_viewed` once the cart is ready. The surrounding
 * server page provides the heading, suggested products, and recently-viewed.
 */
export function CartPageContent() {
  const { lines, itemCount, isReady, clear } = useCart();
  const viewed = React.useRef(false);

  React.useEffect(() => {
    if (isReady && !viewed.current) {
      viewed.current = true;
      track({ name: "cart_viewed", source: "page", item_count: itemCount });
    }
  }, [isReady, itemCount]);

  if (!isReady) return <CartSkeleton />;
  if (lines.length === 0) return <EmptyCart />;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        <CartLines />
        <div className="mt-4">
          <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => clear()}>
            Clear cart
          </Button>
        </div>
      </div>
      <div className="lg:sticky lg:top-24 lg:self-start">
        <CartSummaryPanel />
      </div>
    </div>
  );
}
