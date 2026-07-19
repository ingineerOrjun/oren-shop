import { act, renderHook, waitFor } from "@testing-library/react";
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { computeCartTotals, type CartLine } from "@/domain/cart";

import type { CartPayload } from "../lib/api-contract";
import { CartProvider, useCart } from "./cart-context";

function line(variantId: string, quantity = 1): CartLine {
  return {
    id: variantId,
    productId: "p",
    variantId,
    slug: "s",
    title: "Widget",
    imageUrl: "/i.jpg",
    unitPricePaisa: 10000,
    quantity,
    maxQuantity: 10,
  };
}

function payload(lines: CartLine[]): CartPayload {
  return { id: "cart_1", lines, totals: computeCartTotals(lines), issues: [] };
}

/** Minimal Response-like object — the context only calls `.json()`. */
function jsonRes(body: unknown) {
  return { json: async () => body } as Response;
}

const wrapper = ({ children }: { children: React.ReactNode }) => <CartProvider>{children}</CartProvider>;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("CartProvider / useCart", () => {
  it("hydrates from the server cart on mount", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonRes({ ok: true, data: payload([line("a", 2)]) })));
    const { result } = renderHook(() => useCart(), { wrapper });

    await waitFor(() => expect(result.current.isReady).toBe(true));
    expect(result.current.itemCount).toBe(2);
    expect(result.current.totals.subtotalPaisa).toBe(20000);
  });

  it("reconciles an add with the authoritative server payload", async () => {
    const fetchMock = vi.fn((_url: string, init?: RequestInit) => {
      const method = init?.method ?? "GET";
      if (method === "POST") return Promise.resolve(jsonRes({ ok: true, data: payload([line("a", 3)]) }));
      return Promise.resolve(jsonRes({ ok: true, data: payload([]) }));
    });
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useCart(), { wrapper });
    await waitFor(() => expect(result.current.isReady).toBe(true));

    await act(async () => {
      await result.current.addItem(line("a", 1), { openDrawer: false });
    });

    // Server said 3 (authoritative), not the optimistic 1.
    expect(result.current.itemCount).toBe(3);
    const postCall = fetchMock.mock.calls.find(([, init]) => init?.method === "POST");
    expect(postCall?.[0]).toBe("/api/cart");
    expect(JSON.parse((postCall?.[1] as RequestInit).body as string)).toEqual({ variantId: "a", quantity: 1 });
  });

  it("reverts optimistic state when the server rejects the mutation", async () => {
    const fetchMock = vi.fn((_url: string, init?: RequestInit) => {
      const method = init?.method ?? "GET";
      if (method === "GET") return Promise.resolve(jsonRes({ ok: true, data: payload([line("a", 2)]) }));
      // PATCH fails
      return Promise.resolve(jsonRes({ ok: false, error: { code: "OUT_OF_STOCK", message: "gone" } }));
    });
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useCart(), { wrapper });
    await waitFor(() => expect(result.current.isReady).toBe(true));
    expect(result.current.itemCount).toBe(2);

    await act(async () => {
      await result.current.updateQuantity("a", 5);
    });

    // Reverted to the pre-mutation quantity.
    expect(result.current.itemCount).toBe(2);
  });

  it("clears the cart", async () => {
    const fetchMock = vi.fn((_url: string, init?: RequestInit) => {
      const method = init?.method ?? "GET";
      if (method === "DELETE") return Promise.resolve(jsonRes({ ok: true, data: payload([]) }));
      return Promise.resolve(jsonRes({ ok: true, data: payload([line("a", 2)]) }));
    });
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useCart(), { wrapper });
    await waitFor(() => expect(result.current.itemCount).toBe(2));

    await act(async () => {
      await result.current.clear();
    });

    expect(result.current.itemCount).toBe(0);
  });

  it("throws when used outside a provider", () => {
    // Suppress the expected React error boundary console noise.
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useCart())).toThrow(/must be used within a CartProvider/);
    spy.mockRestore();
  });
});
