import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import { ProductCard } from "./product-card";
import type { ProductSummary } from "./types";

const product: ProductSummary = {
  id: "1",
  slug: "wireless-earbuds",
  title: "Wireless Earbuds Pro",
  imageUrl: "https://picsum.photos/seed/earbuds/400/500",
  priceInPaisa: 499900,
  compareAtPaisa: 699900,
  rating: 4.5,
  reviewCount: 210,
  inStock: true,
  flag: "New",
};

describe("ProductCard", () => {
  it("links the title to the product page and shows the price", () => {
    render(<ProductCard product={product} />);
    expect(screen.getByRole("link", { name: "Wireless Earbuds Pro" })).toHaveAttribute(
      "href",
      "/p/wireless-earbuds",
    );
    expect(screen.getByText("Rs 4,999")).toBeInTheDocument();
  });

  it("wires wishlist and add-to-cart actions", async () => {
    const user = userEvent.setup();
    const onAddToCart = vi.fn();
    const onToggleWishlist = vi.fn();
    render(
      <ProductCard product={product} onAddToCart={onAddToCart} onToggleWishlist={onToggleWishlist} />,
    );
    await user.click(screen.getByRole("button", { name: "Add to wishlist" }));
    expect(onToggleWishlist).toHaveBeenCalledWith(true);
    await user.click(screen.getByRole("button", { name: /add to cart/i }));
    expect(onAddToCart).toHaveBeenCalledOnce();
  });

  it("disables purchase when out of stock", () => {
    render(<ProductCard product={{ ...product, inStock: false }} />);
    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<ProductCard product={product} />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
