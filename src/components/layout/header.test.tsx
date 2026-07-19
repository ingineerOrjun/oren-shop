import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { CartProvider } from "@/features/cart/client/cart-context";

import { Header } from "./header";

const items = [
  { label: "Electronics", href: "/c/electronics" },
  { label: "Fashion", href: "/c/fashion" },
];

/** Header now depends on cart context (live badge + drawer trigger). */
function renderHeader() {
  return render(
    <CartProvider>
      <Header navItems={items} />
    </CartProvider>,
  );
}

describe("Header", () => {
  it("renders a banner landmark with the brand link", () => {
    renderHeader();
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /oren shop/i })).toHaveAttribute("href", "/");
  });

  it("renders the cart trigger (opens the mini-cart)", () => {
    renderHeader();
    const cart = screen.getByRole("button", { name: /cart/i });
    expect(cart).toHaveAttribute("aria-haspopup", "dialog");
  });

  it("has no accessibility violations", async () => {
    const { container } = renderHeader();
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
