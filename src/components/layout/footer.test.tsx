import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Footer } from "./footer";

const sections = [
  {
    title: "Shop",
    links: [
      { label: "All products", href: "/products" },
      { label: "Categories", href: "/categories" },
    ],
  },
  {
    title: "Support",
    links: [{ label: "Contact", href: "/contact" }],
  },
];

describe("Footer", () => {
  it("renders a contentinfo landmark", () => {
    render(<Footer sections={sections} />);
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("shows trust signals including cash on delivery", () => {
    render(<Footer />);
    expect(screen.getByText("Cash on delivery")).toBeInTheDocument();
    expect(screen.getByText("Secure payment")).toBeInTheDocument();
  });

  it("renders link sections when provided", () => {
    render(<Footer sections={sections} />);
    expect(screen.getByRole("navigation", { name: "Footer" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "All products" })).toHaveAttribute("href", "/products");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Footer sections={sections} />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
