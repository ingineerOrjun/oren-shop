import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import { EmptyCart } from "./empty-cart";

describe("EmptyCart", () => {
  it("shows a heading and a shopping CTA", () => {
    render(<EmptyCart />);
    expect(screen.getByRole("heading", { name: /cart is empty/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /start shopping/i })).toHaveAttribute("href", "/products");
  });

  it("invokes onContinue when the CTA is followed (drawer close)", () => {
    const onContinue = vi.fn();
    render(<EmptyCart onContinue={onContinue} />);
    screen.getByRole("link", { name: /start shopping/i }).click();
    expect(onContinue).toHaveBeenCalledOnce();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<EmptyCart />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
