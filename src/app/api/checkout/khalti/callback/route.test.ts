import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
}));
vi.mock("@/features/payment/server/payment.service", () => ({ verifyPayment: vi.fn() }));

import { verifyPayment } from "@/features/payment/server/payment.service";

import { GET } from "./route";

const req = (pidx?: string) =>
  new Request(`http://localhost/api/checkout/khalti/callback${pidx != null ? `?pidx=${pidx}` : ""}`);

async function redirectTarget(res: Promise<unknown>): Promise<string> {
  try {
    await res;
    return "(no redirect)";
  } catch (e) {
    return (e as Error).message.replace("REDIRECT:", "");
  }
}

beforeEach(() => vi.clearAllMocks());

describe("GET /api/checkout/khalti/callback", () => {
  it("verifies then redirects to the order with payment=success", async () => {
    vi.mocked(verifyPayment).mockResolvedValue({ outcome: "success", orderNumber: "ORN-1", changed: true });
    const target = await redirectTarget(GET(req("mock_1")));
    expect(verifyPayment).toHaveBeenCalledWith("mock_1");
    expect(target).toBe("/account/orders/ORN-1?payment=success");
  });

  it("redirects with payment=failed on a failed outcome", async () => {
    vi.mocked(verifyPayment).mockResolvedValue({ outcome: "failed", orderNumber: "ORN-1", changed: true });
    const target = await redirectTarget(GET(req("mock_1")));
    expect(target).toBe("/account/orders/ORN-1?payment=failed");
  });

  it("redirects to the cart for a missing/invalid pidx (no verify)", async () => {
    const target = await redirectTarget(GET(req("")));
    expect(verifyPayment).not.toHaveBeenCalled();
    expect(target).toBe("/cart");
  });

  it("reveals nothing for an unknown pidx", async () => {
    vi.mocked(verifyPayment).mockResolvedValue({ outcome: "not_found", changed: false });
    const target = await redirectTarget(GET(req("ghost")));
    expect(target).toBe("/cart");
  });
});
