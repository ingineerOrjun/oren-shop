import { beforeEach, describe, expect, it, vi } from "vitest";

import type { CartPayload } from "@/features/cart/lib/api-contract";
import { CartError } from "@/features/cart/lib/errors";

// Mock the server orchestration so route tests stay DB-free and deterministic.
vi.mock("@/features/cart/server/cart.service", () => ({
  getCartPayload: vi.fn(),
  addItemToCart: vi.fn(),
  updateCartItem: vi.fn(),
  clearCart: vi.fn(),
}));

import * as service from "@/features/cart/server/cart.service";

import { DELETE, GET, PATCH, POST } from "./route";

const EMPTY: CartPayload = {
  id: "cart_1",
  lines: [],
  totals: { itemCount: 0, subtotalPaisa: 0, discountPaisa: 0, shippingPaisa: 0, taxPaisa: 0, totalPaisa: 0 },
  issues: [],
};

const VID = "cmrrcounv001hswv6i5l47pdg";

function post(body: unknown): Request {
  return new Request("http://localhost/api/cart", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("GET /api/cart", () => {
  it("returns the current cart in the ok envelope, uncached", async () => {
    vi.mocked(service.getCartPayload).mockResolvedValue(EMPTY);
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    await expect(res.json()).resolves.toEqual({ ok: true, data: EMPTY });
  });
});

describe("POST /api/cart", () => {
  it("adds a valid item", async () => {
    vi.mocked(service.addItemToCart).mockResolvedValue(EMPTY);
    const res = await POST(post({ variantId: VID, quantity: 2 }));
    expect(res.status).toBe(200);
    expect(service.addItemToCart).toHaveBeenCalledWith(VID, 2);
    await expect(res.json()).resolves.toEqual({ ok: true, data: EMPTY });
  });

  it("rejects an invalid body with 422 and never touches the service", async () => {
    const res = await POST(post({ variantId: VID, quantity: 0 }));
    expect(res.status).toBe(422);
    expect(service.addItemToCart).not.toHaveBeenCalled();
    const json = await res.json();
    expect(json.ok).toBe(false);
    expect(json.error.code).toBe("INVALID_REQUEST");
  });

  it("maps a domain CartError to its HTTP status + code", async () => {
    vi.mocked(service.addItemToCart).mockRejectedValue(new CartError("OUT_OF_STOCK", "gone"));
    const res = await POST(post({ variantId: VID, quantity: 1 }));
    expect(res.status).toBe(409);
    const json = await res.json();
    expect(json).toEqual({ ok: false, error: { code: "OUT_OF_STOCK", message: "gone" } });
  });

  it("does not leak internals on an unexpected error", async () => {
    vi.mocked(service.addItemToCart).mockRejectedValue(new Error("boom: secret stack"));
    const res = await POST(post({ variantId: VID, quantity: 1 }));
    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json.error.code).toBe("INTERNAL");
    expect(JSON.stringify(json)).not.toContain("secret");
  });
});

describe("PATCH /api/cart", () => {
  it("updates a quantity (0 allowed)", async () => {
    vi.mocked(service.updateCartItem).mockResolvedValue(EMPTY);
    const res = await PATCH(post({ variantId: VID, quantity: 0 }));
    expect(res.status).toBe(200);
    expect(service.updateCartItem).toHaveBeenCalledWith(VID, 0);
  });

  it("rejects a negative quantity", async () => {
    const res = await PATCH(post({ variantId: VID, quantity: -3 }));
    expect(res.status).toBe(422);
    expect(service.updateCartItem).not.toHaveBeenCalled();
  });
});

describe("DELETE /api/cart", () => {
  it("clears the cart", async () => {
    vi.mocked(service.clearCart).mockResolvedValue(EMPTY);
    const res = await DELETE();
    expect(res.status).toBe(200);
    expect(service.clearCart).toHaveBeenCalledOnce();
  });
});
