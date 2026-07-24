import { beforeEach, describe, expect, it, vi } from "vitest";

import { PaymentError } from "@/features/payment/lib/errors";

vi.mock("@/features/orders/server/access", () => ({ canAccessOrder: vi.fn() }));
vi.mock("@/features/payment/server/payment.service", () => ({ retryPayment: vi.fn() }));

import { canAccessOrder } from "@/features/orders/server/access";
import { retryPayment } from "@/features/payment/server/payment.service";

import { POST } from "./route";

const params = Promise.resolve({ orderNumber: "ORN-1" });
const req = () => new Request("http://localhost/api/payments/ORN-1/retry", { method: "POST" });

beforeEach(() => vi.clearAllMocks());

describe("POST /api/payments/[orderNumber]/retry", () => {
  it("404s (no enumeration) when the browser doesn't own the order", async () => {
    vi.mocked(canAccessOrder).mockResolvedValue(false);
    const res = await POST(req(), { params });
    expect(res.status).toBe(404);
    expect(retryPayment).not.toHaveBeenCalled();
  });

  it("returns a redirect URL for an owned, retriable order", async () => {
    vi.mocked(canAccessOrder).mockResolvedValue(true);
    vi.mocked(retryPayment).mockResolvedValue({ paymentUrl: "https://khalti/pay/x" });
    const res = await POST(req(), { params });
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ ok: true, data: { redirectUrl: "https://khalti/pay/x" } });
  });

  it("409s when the order can no longer be paid", async () => {
    vi.mocked(canAccessOrder).mockResolvedValue(true);
    vi.mocked(retryPayment).mockRejectedValue(new PaymentError("NOT_RETRIABLE", "no"));
    const res = await POST(req(), { params });
    expect(res.status).toBe(409);
  });
});
