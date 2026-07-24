import { beforeEach, describe, expect, it, vi } from "vitest";

import type { EmailProvider, OrderEmailData } from "../types";

vi.mock("../server/email.repository", () => ({
  emailRepository: {
    getStatus: vi.fn(),
    record: vi.fn(),
  },
}));

import { setEmailProvider } from "../providers/registry";
import { emailRepository } from "../server/email.repository";
import { sendOrderEmail } from "./email.service";

const DATA: OrderEmailData = {
  orderId: "order_1",
  orderNumber: "ORN-2026-AAA111",
  customerName: "Aarav Sharma",
  email: "aarav@example.com",
  items: [{ title: "Headphones", variantLabel: "Black", quantity: 1, lineTotalPaisa: 799900 }],
  subtotalPaisa: 799900,
  shippingPaisa: 10000,
  totalPaisa: 809900,
  addressLine: "Baneshwor, Kathmandu, Bagmati",
  etaLabel: "Delivery in 2–4 days",
  paymentLabel: "Cash on Delivery",
  orderUrl: "https://oren.shop/order/ORN-2026-AAA111",
};

function mockProvider(ok: boolean): EmailProvider & { send: ReturnType<typeof vi.fn> } {
  return { id: "mock", send: vi.fn().mockResolvedValue({ ok, provider: "mock", messageId: ok ? "m_1" : undefined, error: ok ? undefined : "boom" }) };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("sendOrderEmail", () => {
  it("renders + sends + records SENT on the first send", async () => {
    vi.mocked(emailRepository.getStatus).mockResolvedValue(null);
    const provider = mockProvider(true);
    setEmailProvider(provider);

    const outcome = await sendOrderEmail("ORDER_RECEIVED", DATA);

    expect(outcome).toEqual({ sent: true, skipped: false, error: undefined });
    expect(provider.send).toHaveBeenCalledOnce();
    const message = provider.send.mock.calls[0][0];
    expect(message.to).toBe("aarav@example.com");
    expect(message.subject).toContain("ORN-2026-AAA111");
    expect(message.html).toContain("ORN-2026-AAA111"); // real React Email render
    expect(emailRepository.record).toHaveBeenCalledWith(
      expect.objectContaining({ orderId: "order_1", type: "ORDER_RECEIVED", status: "SENT" }),
    );
  });

  it("dedupes — never re-sends an already SENT email", async () => {
    vi.mocked(emailRepository.getStatus).mockResolvedValue("SENT");
    const provider = mockProvider(true);
    setEmailProvider(provider);

    const outcome = await sendOrderEmail("ORDER_RECEIVED", DATA);

    expect(outcome).toEqual({ sent: false, skipped: true });
    expect(provider.send).not.toHaveBeenCalled();
    expect(emailRepository.record).not.toHaveBeenCalled();
  });

  it("records FAILED when the provider fails (retryable)", async () => {
    vi.mocked(emailRepository.getStatus).mockResolvedValue(null);
    const provider = mockProvider(false);
    setEmailProvider(provider);

    const outcome = await sendOrderEmail("ORDER_SHIPPED", DATA);

    expect(outcome.sent).toBe(false);
    expect(emailRepository.record).toHaveBeenCalledWith(
      expect.objectContaining({ type: "ORDER_SHIPPED", status: "FAILED", error: "boom" }),
    );
  });

  it("skips (no send) when there is no recipient", async () => {
    const provider = mockProvider(true);
    setEmailProvider(provider);
    const outcome = await sendOrderEmail("ORDER_RECEIVED", { ...DATA, email: "" });
    expect(outcome.skipped).toBe(true);
    expect(provider.send).not.toHaveBeenCalled();
  });
});
