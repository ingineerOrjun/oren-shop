import { beforeEach, describe, expect, it, vi } from "vitest";

import type { OrderConfirmation } from "@/features/checkout/lib/api-contract";
import { CheckoutError, PaymentUnavailableError } from "@/features/checkout/lib/errors";

vi.mock("@/features/checkout/server/checkout.service", () => ({
  placeOrder: vi.fn(),
}));

import * as service from "@/features/checkout/server/checkout.service";

import { POST } from "./route";

const CONFIRMATION: OrderConfirmation = {
  orderNumber: "ORN-2026-ABC123",
  status: "pending",
  placedAt: "2026-07-19T00:00:00.000Z",
  lines: [],
  totals: { itemCount: 1, subtotalPaisa: 250000, discountPaisa: 0, shippingPaisa: 10000, taxPaisa: 0, totalPaisa: 260000 },
  shippingAddress: { fullName: "A", email: "a@example.com", phone: "9812345678", province: "Bagmati", district: "Kathmandu", municipality: "Kathmandu" },
  paymentMethod: "cod",
  paymentLabel: "Cash on Delivery",
  shippingZone: "valley",
  etaLabel: "Delivery in 2–4 days",
};

const VALID_BODY = {
  address: {
    fullName: "Aarav Sharma",
    email: "aarav@example.com",
    phone: "9812345678",
    province: "Bagmati",
    district: "Kathmandu",
    municipality: "Kathmandu",
    ward: "10",
  },
  paymentMethod: "cod",
  idempotencyKey: "a1b2c3d4e5f6g7",
};

function post(body: unknown): Request {
  return new Request("http://localhost/api/checkout", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => vi.clearAllMocks());

describe("POST /api/checkout", () => {
  it("creates a COD order (201) and returns the confirmed outcome", async () => {
    vi.mocked(service.placeOrder).mockResolvedValue({ kind: "confirmed", order: CONFIRMATION });
    const res = await POST(post(VALID_BODY));
    expect(res.status).toBe(201);
    expect(res.headers.get("cache-control")).toBe("no-store");
    await expect(res.json()).resolves.toEqual({ ok: true, data: { kind: "confirmed", order: CONFIRMATION } });
  });

  it("returns 200 + a redirect outcome for a gateway (Khalti) order", async () => {
    vi.mocked(service.placeOrder).mockResolvedValue({
      kind: "redirect",
      redirectUrl: "https://khalti/pay/xyz",
      orderNumber: "ORN-2026-ABC123",
    });
    const res = await POST(post({ ...VALID_BODY, paymentMethod: "khalti" }));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data.kind).toBe("redirect");
    expect(json.data.redirectUrl).toContain("khalti");
  });

  it("rejects an invalid body with 422 and never calls the service", async () => {
    const res = await POST(post({ ...VALID_BODY, address: { ...VALID_BODY.address, phone: "123" } }));
    expect(res.status).toBe(422);
    expect(service.placeOrder).not.toHaveBeenCalled();
  });

  it("maps EMPTY_CART to 409", async () => {
    vi.mocked(service.placeOrder).mockRejectedValue(new CheckoutError("EMPTY_CART", "Your cart is empty."));
    const res = await POST(post(VALID_BODY));
    expect(res.status).toBe(409);
    expect((await res.json()).error.code).toBe("EMPTY_CART");
  });

  it("maps a payment-unavailable method to 422", async () => {
    vi.mocked(service.placeOrder).mockRejectedValue(new PaymentUnavailableError("Khalti coming soon"));
    const res = await POST(post({ ...VALID_BODY, paymentMethod: "khalti" }));
    expect(res.status).toBe(422);
    expect((await res.json()).error.code).toBe("PAYMENT_UNAVAILABLE");
  });

  it("does not leak internals on an unexpected error", async () => {
    vi.mocked(service.placeOrder).mockRejectedValue(new Error("secret db string"));
    const res = await POST(post(VALID_BODY));
    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json.error.code).toBe("INTERNAL");
    expect(JSON.stringify(json)).not.toContain("secret");
  });
});
