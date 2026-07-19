import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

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

  it("renders the CTA as a link to the PDP and a wishlist toggle island", async () => {
    const user = userEvent.setup();
    render(<ProductCard product={product} />);
    // CTA is a server-rendered Link (variant selection happens on the PDP).
    expect(screen.getByRole("link", { name: /add to cart/i })).toHaveAttribute(
      "href",
      "/p/wireless-earbuds",
    );
    // Wishlist is a self-contained client island.
    const wishlist = screen.getByRole("button", { name: "Add to wishlist" });
    await user.click(wishlist);
    expect(screen.getByRole("button", { name: "Remove from wishlist" })).toBeInTheDocument();
  });

  it("shows a 'View' CTA when out of stock", () => {
    render(<ProductCard product={{ ...product, inStock: false }} />);
    expect(screen.getByRole("link", { name: "View" })).toHaveAttribute("href", "/p/wireless-earbuds");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<ProductCard product={product} />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
