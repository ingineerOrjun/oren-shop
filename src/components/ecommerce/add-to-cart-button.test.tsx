import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import { AddToCartButton } from "./add-to-cart-button";

describe("AddToCartButton", () => {
  it("calls onAddToCart when clicked", async () => {
    const user = userEvent.setup();
    const onAddToCart = vi.fn();
    render(<AddToCartButton onAddToCart={onAddToCart} />);
    await user.click(screen.getByRole("button", { name: /add to cart/i }));
    expect(onAddToCart).toHaveBeenCalledOnce();
  });

  it("shows a sold-out disabled state when out of stock", () => {
    render(<AddToCartButton inStock={false} />);
    const btn = screen.getByRole("button", { name: "Sold out" });
    expect(btn).toBeDisabled();
  });

  it("shows a pending state while the async handler resolves", async () => {
    const user = userEvent.setup();
    let resolve!: () => void;
    const onAddToCart = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    render(<AddToCartButton onAddToCart={onAddToCart} />);
    const btn = screen.getByRole("button", { name: /add to cart/i });
    await user.click(btn);
    expect(btn).toHaveAttribute("aria-busy", "true");
    resolve();
    await waitFor(() => expect(btn).not.toHaveAttribute("aria-busy"));
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<AddToCartButton />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
