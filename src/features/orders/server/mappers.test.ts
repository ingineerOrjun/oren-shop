import { describe, expect, it } from "vitest";

import { getTimeline } from "../domain/state-machine";
import { toAdminOrderListItem, toOrderDetail, toOrderListItem } from "./mappers";

const listRow = {
  orderNumber: "ORN-2026-AAA111",
  status: "SHIPPED",
  placedAt: new Date("2026-07-19T10:00:00Z"),
  grandTotalInPaisa: 809900,
  shipToName: "Aarav Sharma",
  items: [
    { quantity: 2, product: { images: [{ url: "/a.jpg" }] } },
    { quantity: 1, product: { images: [] } },
  ],
  payments: [{ method: "COD" }],
};

describe("toOrderListItem", () => {
  it("maps status, item count, total, and thumbnails", () => {
    const item = toOrderListItem(listRow);
    expect(item.orderNumber).toBe("ORN-2026-AAA111");
    expect(item.status).toBe("shipped");
    expect(item.itemCount).toBe(3);
    expect(item.totalPaisa).toBe(809900);
    expect(item.thumbnails).toEqual(["/a.jpg", "/placeholder-product.svg"]);
  });
});

describe("toAdminOrderListItem", () => {
  it("adds customer name + payment label", () => {
    const item = toAdminOrderListItem(listRow);
    expect(item.customerName).toBe("Aarav Sharma");
    expect(item.paymentLabel).toBe("Cash on Delivery");
  });
});

const detailRow = {
  orderNumber: "ORN-2026-AAA111",
  status: "CONFIRMED",
  placedAt: new Date("2026-07-19T10:00:00Z"),
  subtotalInPaisa: 799900,
  discountInPaisa: 0,
  shippingInPaisa: 10000,
  taxInPaisa: 0,
  grandTotalInPaisa: 809900,
  shipToName: "Aarav Sharma",
  shipToEmail: "aarav@example.com",
  shipToPhone: "9812345678",
  shipToProvince: "Bagmati",
  shipToDistrict: "Kathmandu",
  shipToMunicipality: "Kathmandu",
  shipToWard: "10",
  shipToStreet: "Baneshwor",
  shipToLandmark: "City Hall",
  items: [
    {
      id: "oi_1",
      productId: "p1",
      variantId: "v1",
      titleSnapshot: "TechNova Headphones",
      variantSnapshot: "Color: Black",
      unitPriceInPaisa: 399950,
      quantity: 2,
      product: { slug: "technova-headphones", images: [{ url: "/h.jpg" }] },
    },
  ],
  payments: [{ method: "COD" }],
};

describe("toOrderDetail", () => {
  it("maps lines, stored totals, address, payment, ETA, canCancel", () => {
    const timeline = getTimeline("confirmed");
    const detail = toOrderDetail(detailRow, timeline);

    expect(detail.status).toBe("confirmed");
    expect(detail.lines).toHaveLength(1);
    expect(detail.lines[0]).toMatchObject({ title: "TechNova Headphones", variantLabel: "Color: Black", quantity: 2, slug: "technova-headphones", imageUrl: "/h.jpg" });
    // Totals come from the immutable snapshot, not recomputed.
    expect(detail.totals).toMatchObject({ itemCount: 2, subtotalPaisa: 799900, shippingPaisa: 10000, totalPaisa: 809900 });
    expect(detail.shippingAddress).toMatchObject({ fullName: "Aarav Sharma", email: "aarav@example.com", ward: "10" });
    expect(detail.paymentLabel).toBe("Cash on Delivery");
    expect(detail.etaLabel).toMatch(/2–4 days/); // Kathmandu = valley
    expect(detail.canCancel).toBe(true); // confirmed is before shipping
    expect(detail.timeline).toBe(timeline);
  });

  it("marks a shipped order as not cancellable", () => {
    const detail = toOrderDetail({ ...detailRow, status: "SHIPPED" }, getTimeline("shipped"));
    expect(detail.canCancel).toBe(false);
  });
});
