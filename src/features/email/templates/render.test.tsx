import { describe, expect, it } from "vitest";

import type { OrderEmailData } from "../types";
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
});
