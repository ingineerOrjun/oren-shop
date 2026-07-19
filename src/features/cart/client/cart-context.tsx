"use client";

import * as React from "react";

import { toast } from "@/components/ui/toaster";
import {
  computeCartTotals,
  type CartLine,
  type CartTotals,
} from "@/domain/cart";
import { track } from "@/features/analytics";

import { addLine, changeLineQuantity, countItems, removeLine } from "../domain/operations";
import type { InventoryIssue } from "../domain/types";
import type { ApiResponse, CartPayload } from "../lib/api-contract";

type Status = "loading" | "idle" | "syncing";

export interface CartContextValue {
  /** Purchasable, priced lines. */
  lines: CartLine[];
  /** Derived totals (single source of truth: `computeCartTotals`). */
  totals: CartTotals;
  /** Total unit count — the header badge. */
  itemCount: number;
  /** `loading` until the first fetch resolves; `syncing` during a mutation. */
  status: Status;
  /** True once the initial cart load has completed. */
  isReady: boolean;
  /** Mini-cart drawer open state. */
  isOpen: boolean;
  openCart: (source?: "drawer") => void;
  closeCart: () => void;
  /** Add a fully-formed optimistic line; the server reconciles price + stock. */
  addItem: (line: CartLine, opts?: { source?: "pdp" | "card" | "cart"; openDrawer?: boolean }) => Promise<void>;
  /** Set an exact quantity for a variant (0 removes). */
  updateQuantity: (variantId: string, quantity: number) => Promise<void>;
  removeItem: (variantId: string) => Promise<void>;
  clear: () => Promise<void>;
}

const CartContext = React.createContext<CartContextValue | null>(null);

/** Friendly summary when stock reconciliation changed the cart. */
function messageForIssues(issues: InventoryIssue[]): string | null {
  if (issues.length === 0) return null;
  const removed = issues.filter((i) => i.type === "removed").length;
  const reduced = issues.filter((i) => i.type === "reduced").length;
  const parts: string[] = [];
  if (removed) parts.push(`${removed} item${removed > 1 ? "s" : ""} sold out`);
  if (reduced) parts.push(`${reduced} item${reduced > 1 ? "s" : ""} reduced to available stock`);
  return `Cart updated: ${parts.join(" · ")}.`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = React.useState<CartLine[]>([]);
  const [status, setStatus] = React.useState<Status>("loading");
  const [isReady, setReady] = React.useState(false);
  const [isOpen, setOpen] = React.useState(false);

  // Latest lines, readable synchronously inside async mutations (revert/analytics).
  // Synced after commit; mutations run from event handlers, so it's always current.
  const linesRef = React.useRef<CartLine[]>(lines);
  React.useEffect(() => {
    linesRef.current = lines;
  }, [lines]);

  const applyPayload = React.useCallback((data: CartPayload, announceIssues = true) => {
    setLines(data.lines);
    if (announceIssues) {
      const message = messageForIssues(data.issues);
      if (message) toast.warning(message);
    }
  }, []);

  // Initial load — hydrate from the server cart (guest cookie or user).
  React.useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/cart", { headers: { accept: "application/json" } });
        const json = (await res.json()) as ApiResponse<CartPayload>;
        if (active && json.ok) applyPayload(json.data);
      } catch {
        // Offline / transient — cart stays empty; a later mutation retries.
      } finally {
        if (active) {
          setStatus("idle");
          setReady(true);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [applyPayload]);

  /**
   * Apply an optimistic line set, fire the request, and reconcile with the
   * authoritative server payload — reverting on failure. Prices/stock always
   * come back from the server, so the optimistic view is only ever a preview.
   */
  const mutate = React.useCallback(
    async (optimistic: CartLine[], request: () => Promise<Response>) => {
      const previous = linesRef.current;
      setLines(optimistic);
      setStatus("syncing");
      try {
        const res = await request();
        const json = (await res.json()) as ApiResponse<CartPayload>;
        if (!json.ok) throw new Error(json.error.code);
        applyPayload(json.data);
      } catch {
        setLines(previous);
        toast.error("Couldn't update your cart. Please try again.");
      } finally {
        setStatus("idle");
      }
    },
    [applyPayload],
  );

  const openCart = React.useCallback((source: "drawer" = "drawer") => {
    setOpen(true);
    track({ name: "cart_viewed", source, item_count: countItems(linesRef.current) });
  }, []);

  const closeCart = React.useCallback(() => setOpen(false), []);

  const addItem = React.useCallback<CartContextValue["addItem"]>(
    async (line, opts = {}) => {
      const { source = "pdp", openDrawer = true } = opts;
      if (openDrawer) setOpen(true);
      await mutate(addLine(linesRef.current, line), () =>
        fetch("/api/cart", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ variantId: line.variantId, quantity: line.quantity }),
        }),
      );
      track({
        name: "item_added",
        product_id: line.productId,
        variant_id: line.variantId ?? "",
        quantity: line.quantity,
        source,
      });
    },
    [mutate],
  );

  const updateQuantity = React.useCallback<CartContextValue["updateQuantity"]>(
    async (variantId, quantity) => {
      await mutate(changeLineQuantity(linesRef.current, variantId, quantity), () =>
        fetch("/api/cart", {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ variantId, quantity }),
        }),
      );
      track({ name: "quantity_changed", variant_id: variantId, quantity });
    },
    [mutate],
  );

  const removeItem = React.useCallback<CartContextValue["removeItem"]>(
    async (variantId) => {
      const productId = linesRef.current.find((l) => l.variantId === variantId)?.productId;
      await mutate(removeLine(linesRef.current, variantId), () =>
        fetch("/api/cart/item", {
          method: "DELETE",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ variantId }),
        }),
      );
      track({ name: "item_removed", variant_id: variantId, product_id: productId });
    },
    [mutate],
  );

  const clear = React.useCallback<CartContextValue["clear"]>(async () => {
    const count = countItems(linesRef.current);
    await mutate([], () => fetch("/api/cart", { method: "DELETE" }));
    track({ name: "cart_cleared", item_count: count });
  }, [mutate]);

  const totals = React.useMemo(() => computeCartTotals(lines), [lines]);
  const itemCount = totals.itemCount;

  const value = React.useMemo<CartContextValue>(
    () => ({
      lines,
      totals,
      itemCount,
      status,
      isReady,
      isOpen,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clear,
    }),
    [lines, totals, itemCount, status, isReady, isOpen, openCart, closeCart, addItem, updateQuantity, removeItem, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

/** Access the cart. Must be used within {@link CartProvider}. */
export function useCart(): CartContextValue {
  const ctx = React.useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
