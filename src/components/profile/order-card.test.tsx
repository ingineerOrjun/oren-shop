import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import type { OrderSummaryItem } from "@/domain/order";

import { OrderCard } from "./order-card";

const order: OrderSummaryItem = {
  id: "o1",
  orderNumber: "OS-100234",
  status: "shipped",
  placedAt: "Jul 18, 2026",
  itemCount: 3,
  totalPaisa: 1219700,
  items: [
    { title: "Earbuds", imageUrl: "https://picsum.photos/seed/a/48", quantity: 1 },
    { title: "Backpack", imageUrl: "https://picsum.photos/seed/b/48", quantity: 2 },
  ],
};

describe("OrderCard", () => {
  it("shows the order number, status, total, and a detail link", () => {
    render(<OrderCard order={order} />);
    expect(screen.getByText("#OS-100234")).toBeInTheDocument();
    expect(screen.getByText("Shipped")).toBeInTheDocument();
    expect(screen.getByText("Rs 12,197")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View order" })).toHaveAttribute(
      "href",
      "/account/orders/o1",
    );
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<OrderCard order={order} />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
