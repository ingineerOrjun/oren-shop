import { beforeEach, describe, expect, it, vi } from "vitest";

import type { KhaltiGateway } from "../gateway/types";
import { PaymentError } from "../lib/errors";

vi.mock("./payment.repository", () => ({
  paymentRepository: { settle: vi.fn(), findPendingByOrder: vi.fn(), setPidx: vi.fn() },
}));
vi.mock("@/features/orders", () => ({
  orderRepository: { getOrderDetail: vi.fn() },
  buildOrderEmailData: vi.fn(() => ({ orderId: "o1", orderNumber: "ORN-1", email: "a@b.c" })),
}));
vi.mock("@/features/email", () => ({ queueOrderEmail: vi.fn() }));

import { queueOrderEmail } from "@/features/email";
import { orderRepository } from "@/features/orders";

import { setKhaltiGateway } from "../gateway/registry";
import { paymentRepository } from "./payment.repository";
import { retryPayment, verifyPayment } from "./payment.service";

const DETAIL = {
  orderNumber: "ORN-1",
  shippingAddress: { fullName: "A", email: "a@b.c" },
  lines: [{ title: "X", variantLabel: undefined, quantity: 1, unitPricePaisa: 100 }],
  totals: { subtotalPaisa: 100, shippingPaisa: 0, totalPaisa: 100 },
  etaLabel: "2–4 days",
  paymentLabel: "Khalti",
};

function gateway(lookup: Partial<Awaited<ReturnType<KhaltiGateway["lookup"]>>>): KhaltiGateway {
  return {
    id: "khalti-mock",
    initiate: vi.fn().mockResolvedValue({ pidx: "p1", paymentUrl: "/pay" }),
    lookup: vi.fn().mockResolvedValue({ pidx: "p1", status: "Completed", totalAmountPaisa: 100, raw: {}, ...lookup }),
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(orderRepository.getOrderDetail).mockResolvedValue(DETAIL as never);
});

describe("verifyPayment", () => {
  it("looks up, settles, and emails PAYMENT_SUCCESSFUL when the state actually changed", async () => {
    setKhaltiGateway(gateway({ status: "Completed" }));
    vi.mocked(paymentRepository.settle).mockResolvedValue({
      outcome: "success",
      changed: true,
      orderNumber: "ORN-1",
      orderId: "o1",
      recipientEmail: "a@b.c",
    });

    const res = await verifyPayment("p1");
    expect(res.outcome).toBe("success");
    expect(queueOrderEmail).toHaveBeenCalledWith("PAYMENT_SUCCESSFUL", expect.anything());
  });

  it("does NOT email on a duplicate/no-op settlement (idempotent replay)", async () => {
    setKhaltiGateway(gateway({ status: "Completed" }));
    vi.mocked(paymentRepository.settle).mockResolvedValue({
      outcome: "success",
      changed: false,
      orderNumber: "ORN-1",
      orderId: "o1",
      recipientEmail: "a@b.c",
    });

    await verifyPayment("p1");
    expect(queueOrderEmail).not.toHaveBeenCalled();
  });

  it("emails PAYMENT_EXPIRED for an expired settlement", async () => {
    setKhaltiGateway(gateway({ status: "Pending" }));
    vi.mocked(paymentRepository.settle).mockResolvedValue({
      outcome: "expired",
      changed: true,
      orderNumber: "ORN-1",
      orderId: "o1",
      recipientEmail: "a@b.c",
      reason: "expired",
    });

    await verifyPayment("p1", true);
    expect(queueOrderEmail).toHaveBeenCalledWith("PAYMENT_EXPIRED", expect.anything());
  });
});

describe("retryPayment", () => {
  it("throws NOT_RETRIABLE when there's no pending payment", async () => {
    vi.mocked(paymentRepository.findPendingByOrder).mockResolvedValue(null);
    await expect(retryPayment("ORN-1")).rejects.toBeInstanceOf(PaymentError);
  });

  it("starts a fresh session for a pending order", async () => {
    setKhaltiGateway(gateway({}));
    vi.mocked(paymentRepository.findPendingByOrder).mockResolvedValue({
      id: "pay1",
      amountInPaisa: 100,
      order: { id: "o1", shipToEmail: "a@b.c" },
    } as never);
    const res = await retryPayment("ORN-1");
    expect(res.paymentUrl).toBe("/pay");
  });
});
