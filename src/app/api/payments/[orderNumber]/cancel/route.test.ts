import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/orders/server/access", () => ({ canAccessOrder: vi.fn() }));
vi.mock("@/features/payment/server/payment.service", () => ({ cancelReservation: vi.fn() }));

import { canAccessOrder } from "@/features/orders/server/access";
import { cancelReservation } from "@/features/payment/server/payment.service";

import { POST } from "./route";

const params = Promise.resolve({ orderNumber: "ORN-1" });
const req = () => new Request("http://localhost/api/payments/ORN-1/cancel", { method: "POST" });

beforeEach(() => vi.clearAllMocks());

describe("POST /api/payments/[orderNumber]/cancel", () => {
  it("404s when the browser doesn't own the order", async () => {
    vi.mocked(canAccessOrder).mockResolvedValue(false);
    const res = await POST(req(), { params });
    expect(res.status).toBe(404);
    expect(cancelReservation).not.toHaveBeenCalled();
  });

  it("cancels an owned pending gateway order", async () => {
    vi.mocked(canAccessOrder).mockResolvedValue(true);
    vi.mocked(cancelReservation).mockResolvedValue({ outcome: "failed", changed: true });
    const res = await POST(req(), { params });
    expect(res.status).toBe(200);
    expect(cancelReservation).toHaveBeenCalledWith("ORN-1");
    await expect(res.json()).resolves.toEqual({ ok: true, data: { status: "cancelled", changed: true } });
  });
});
