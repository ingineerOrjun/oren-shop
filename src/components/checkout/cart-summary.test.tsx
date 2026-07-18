import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import { computeCartTotals, type CartLine } from "@/domain/cart";

import { CartSummary } from "./cart-summary";

const lines: CartLine[] = [
  { id: "l1", productId: "p1", slug: "a", title: "A", imageUrl: "x", unitPricePaisa: 100000, quantity: 2 },
];

describe("CartSummary", () => {
  it("renders totals from computeCartTotals", () => {
    const totals = computeCartTotals(lines, { coupon: { code: "X", type: "percent", value: 10 } });
    render(<CartSummary totals={totals} />);
    expect(screen.getByText("Rs 2,000")).toBeInTheDocument(); // subtotal
    expect(screen.getByText("-Rs 200")).toBeInTheDocument(); // discount
    expect(screen.getByText("Rs 1,800")).toBeInTheDocument(); // total
  });

  it("calls onCheckout", async () => {
    const user = userEvent.setup();
    const onCheckout = vi.fn();
    render(<CartSummary totals={computeCartTotals(lines)} onCheckout={onCheckout} />);
    await user.click(screen.getByRole("button", { name: /proceed to checkout/i }));
    expect(onCheckout).toHaveBeenCalledOnce();
  });

  it("disables checkout for an empty cart", () => {
    render(<CartSummary totals={computeCartTotals([])} />);
    expect(screen.getByRole("button", { name: /proceed to checkout/i })).toBeDisabled();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<CartSummary totals={computeCartTotals(lines)} />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
