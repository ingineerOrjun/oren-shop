import { beforeEach, describe, expect, it, vi } from "vitest";

import { OrderError } from "@/features/orders/lib/errors";

vi.mock("@/features/admin/server/auth", () => ({ isAdmin: vi.fn() }));
vi.mock("@/features/orders/server/order.service", () => ({ transitionOrderStatus: vi.fn() }));

import { isAdmin } from "@/features/admin/server/auth";
import { transitionOrderStatus } from "@/features/orders/server/order.service";

import { PATCH } from "./route";

const params = Promise.resolve({ orderNumber: "ORN-2026-AAA111" });

function req(body: unknown): Request {
  return new Request("http://localhost/api/admin/orders/ORN-2026-AAA111/status", {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => vi.clearAllMocks());

describe("PATCH /api/admin/orders/[orderNumber]/status", () => {
  it("rejects unauthenticated requests with 401", async () => {
    vi.mocked(isAdmin).mockResolvedValue(false);
    const res = await PATCH(req({ status: "confirmed" }), { params });
    expect(res.status).toBe(401);
    expect(transitionOrderStatus).not.toHaveBeenCalled();
  });

  it("transitions a valid status for an admin (200) + reports email queued", async () => {
    vi.mocked(isAdmin).mockResolvedValue(true);
    vi.mocked(transitionOrderStatus).mockResolvedValue({ detail: { status: "confirmed" } as never, emailQueued: true });
    const res = await PATCH(req({ status: "confirmed" }), { params });
    expect(res.status).toBe(200);
    expect(transitionOrderStatus).toHaveBeenCalledWith("ORN-2026-AAA111", "confirmed", null);
    await expect(res.json()).resolves.toEqual({ ok: true, data: { status: "confirmed", emailQueued: true } });
  });

  it("rejects an invalid status value with 422", async () => {
    vi.mocked(isAdmin).mockResolvedValue(true);
    const res = await PATCH(req({ status: "teleported" }), { params });
    expect(res.status).toBe(422);
    expect(transitionOrderStatus).not.toHaveBeenCalled();
  });

  it("maps an illegal transition to 409", async () => {
    vi.mocked(isAdmin).mockResolvedValue(true);
    vi.mocked(transitionOrderStatus).mockRejectedValue(new OrderError("INVALID_TRANSITION", "nope"));
    const res = await PATCH(req({ status: "delivered" }), { params });
    expect(res.status).toBe(409);
    expect((await res.json()).error.code).toBe("INVALID_TRANSITION");
  });
});
