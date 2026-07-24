import { beforeEach, describe, expect, it, vi } from "vitest";

import { OrderError } from "@/features/orders/lib/errors";

vi.mock("@/features/orders/server/access", () => ({ canAccessOrder: vi.fn() }));
vi.mock("@/features/orders/server/order.service", () => ({ transitionOrderStatus: vi.fn() }));

import { canAccessOrder } from "@/features/orders/server/access";
import { transitionOrderStatus } from "@/features/orders/server/order.service";

import { POST } from "./route";

const params = Promise.resolve({ orderNumber: "ORN-2026-AAA111" });
const req = () => new Request("http://localhost/api/orders/ORN-2026-AAA111/cancel", { method: "POST" });

beforeEach(() => vi.clearAllMocks());

describe("POST /api/orders/[orderNumber]/cancel", () => {
  it("404s (no enumeration) when the browser doesn't own the order", async () => {
    vi.mocked(canAccessOrder).mockResolvedValue(false);
    const res = await POST(req(), { params });
    expect(res.status).toBe(404);
    expect(transitionOrderStatus).not.toHaveBeenCalled();
  });

  it("cancels an owned, cancellable order (200)", async () => {
    vi.mocked(canAccessOrder).mockResolvedValue(true);
    vi.mocked(transitionOrderStatus).mockResolvedValue({ detail: { status: "cancelled" } as never, emailQueued: true });
    const res = await POST(req(), { params });
    expect(res.status).toBe(200);
    expect(transitionOrderStatus).toHaveBeenCalledWith("ORN-2026-AAA111", "cancelled", null);
    await expect(res.json()).resolves.toEqual({ ok: true, data: { status: "cancelled" } });
  });

  it("409s when the order can no longer be cancelled (already shipped)", async () => {
    vi.mocked(canAccessOrder).mockResolvedValue(true);
    vi.mocked(transitionOrderStatus).mockRejectedValue(new OrderError("INVALID_TRANSITION", "shipped"));
    const res = await POST(req(), { params });
    expect(res.status).toBe(409);
  });
});
