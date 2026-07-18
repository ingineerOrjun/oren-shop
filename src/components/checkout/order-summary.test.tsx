import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { computeCartTotals, type CartLine } from "@/domain/cart";

import { OrderSummary } from "./order-summary";

const lines: CartLine[] = [
  { id: "l1", productId: "p1", slug: "a", title: "Earbuds", imageUrl: "https://picsum.photos/seed/a/48", unitPricePaisa: 100000, quantity: 2 },
  { id: "l2", productId: "p2", slug: "b", title: "Kettle", imageUrl: "https://picsum.photos/seed/b/48", unitPricePaisa: 50000, quantity: 1 },
];

describe("OrderSummary", () => {
  it("lists ordered items with the item count and total", () => {
    render(<OrderSummary lines={lines} totals={computeCartTotals(lines)} paymentLabel="Cash on Delivery" />);
    expect(screen.getByText("Earbuds")).toBeInTheDocument();
    expect(screen.getByText(/3 items/)).toBeInTheDocument();
    // Subtotal and Total both read Rs 2,500 (no discount/shipping/tax).
    expect(screen.getAllByText("Rs 2,500").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Cash on Delivery")).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<OrderSummary lines={lines} totals={computeCartTotals(lines)} />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
