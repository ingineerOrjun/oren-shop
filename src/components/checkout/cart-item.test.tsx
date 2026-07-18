import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import type { CartLine } from "@/domain/cart";

import { CartItem } from "./cart-item";

const line: CartLine = {
  id: "l1",
  productId: "p1",
  slug: "earbuds",
  title: "Wireless Earbuds Pro",
  variantLabel: "Black",
  imageUrl: "https://picsum.photos/seed/e/80",
  unitPricePaisa: 129900,
  quantity: 2,
  maxQuantity: 5,
};

describe("CartItem", () => {
  it("shows the line total from the domain (unit × qty)", () => {
    render(<CartItem line={line} />);
    expect(screen.getByText("Rs 2,598")).toBeInTheDocument();
  });

  it("emits quantity changes and removal", async () => {
    const user = userEvent.setup();
    const onQuantityChange = vi.fn();
    const onRemove = vi.fn();
    render(<CartItem line={line} onQuantityChange={onQuantityChange} onRemove={onRemove} />);
    await user.click(screen.getByRole("button", { name: "Increase quantity" }));
    expect(onQuantityChange).toHaveBeenCalledWith(3);
    await user.click(screen.getByRole("button", { name: "Remove Wireless Earbuds Pro" }));
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<CartItem line={line} />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
