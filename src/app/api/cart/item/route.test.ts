import { beforeEach, describe, expect, it, vi } from "vitest";

import type { CartPayload } from "@/features/cart/lib/api-contract";

vi.mock("@/features/cart/server/cart.service", () => ({
  removeCartItem: vi.fn(),
}));

import * as service from "@/features/cart/server/cart.service";

import { DELETE } from "./route";

const EMPTY: CartPayload = {
  id: "cart_1",
  lines: [],
  totals: { itemCount: 0, subtotalPaisa: 0, discountPaisa: 0, shippingPaisa: 0, taxPaisa: 0, totalPaisa: 0 },
  issues: [],
};

const VID = "cmrrcounv001hswv6i5l47pdg";

function del(body: unknown): Request {
  return new Request("http://localhost/api/cart/item", {
    method: "DELETE",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => vi.clearAllMocks());

describe("DELETE /api/cart/item", () => {
  it("removes a line by variant id", async () => {
    vi.mocked(service.removeCartItem).mockResolvedValue(EMPTY);
    const res = await DELETE(del({ variantId: VID }));
    expect(res.status).toBe(200);
    expect(service.removeCartItem).toHaveBeenCalledWith(VID);
    await expect(res.json()).resolves.toEqual({ ok: true, data: EMPTY });
  });

  it("rejects a malformed body with 422", async () => {
    const res = await DELETE(del({ variantId: "" }));
    expect(res.status).toBe(422);
    expect(service.removeCartItem).not.toHaveBeenCalled();
  });
});
