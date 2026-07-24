import { describe, expect, it } from "vitest";

import type { OrderEmailData, OrderEmailType } from "../types";
import { renderOrderEmail } from "./render";

const DATA: OrderEmailData = {
  orderId: "order_1",
  orderNumber: "ORN-2026-BBB222",
  customerName: "Sita Rai",
  email: "sita@example.com",
  items: [{ title: "Wireless Earbuds", variantLabel: "White", quantity: 2, lineTotalPaisa: 999800 }],
  subtotalPaisa: 999800,
  shippingPaisa: 15000,
  totalPaisa: 1014800,
  addressLine: "Lakeside, Pokhara, Gandaki",
  etaLabel: "Delivery in 3–7 days",
  paymentLabel: "Cash on Delivery",
  orderUrl: "https://oren.shop/order/ORN-2026-BBB222",
};

describe("renderOrderEmail", () => {
  it("renders subject + branded HTML + plaintext for a received email", async () => {
    const { subject, html, text } = await renderOrderEmail("ORDER_RECEIVED", DATA);
    expect(subject).toContain("ORN-2026-BBB222");
    expect(html).toContain("ORN-2026-BBB222");
    expect(html).toContain("Wireless Earbuds");
    expect(html).toContain("Oren"); // brand
    expect(html).toContain(DATA.orderUrl);
    // Plaintext fallback has no tags.
    expect(text).not.toContain("<div");
    expect(text).toContain("ORN-2026-BBB222");
  });

  it("omits the item list for a cancelled email", async () => {
    const { html, subject } = await renderOrderEmail("ORDER_CANCELLED", DATA);
    expect(subject.toLowerCase()).toContain("cancelled");
    expect(html).not.toContain("Wireless Earbuds");
  });

  it("renders all 10 transactional emails with a correct, unique subject", async () => {
    const cases: [OrderEmailType, RegExp][] = [
      ["ORDER_RECEIVED", /received/i],
      ["ORDER_CONFIRMED", /confirmed/i],
      ["ORDER_PACKED", /packed/i],
      ["ORDER_SHIPPED", /shipped/i],
      ["ORDER_OUT_FOR_DELIVERY", /out for delivery/i],
      ["ORDER_DELIVERED", /delivered/i],
      ["ORDER_CANCELLED", /cancelled/i],
      ["PAYMENT_SUCCESSFUL", /payment received/i],
      ["PAYMENT_FAILED", /payment failed/i],
      ["PAYMENT_EXPIRED", /expired/i],
    ];
    const subjects = new Set<string>();
    for (const [type, re] of cases) {
      const { subject, html } = await renderOrderEmail(type, DATA);
      expect(subject).toMatch(re);
      expect(subject).toContain("ORN-2026-BBB222");
      expect(html).toContain("ORN-2026-BBB222");
      subjects.add(subject);
    }
    expect(subjects.size).toBe(cases.length); // every email has a distinct subject
  });
});
