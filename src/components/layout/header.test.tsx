import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Header } from "./header";

const items = [
  { label: "Electronics", href: "/c/electronics" },
  { label: "Fashion", href: "/c/fashion" },
];

describe("Header", () => {
  it("renders a banner landmark with the brand link", () => {
    render(<Header navItems={items} />);
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /oren shop/i })).toHaveAttribute("href", "/");
  });

  it("labels the cart with its item count", () => {
    render(<Header navItems={items} cartCount={3} />);
    expect(screen.getByRole("link", { name: "Cart (3)" })).toBeInTheDocument();
  });

  it("omits the count from the cart label when empty", () => {
    render(<Header navItems={items} cartCount={0} />);
    expect(screen.getByRole("link", { name: "Cart" })).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Header navItems={items} cartCount={2} />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
