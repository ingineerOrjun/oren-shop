import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Navigation } from "./navigation";

const items = [
  { label: "Electronics", href: "/c/electronics" },
  { label: "Fashion", href: "/c/fashion" },
  { label: "Home", href: "/c/home" },
];

describe("Navigation", () => {
  it("renders a labelled nav with all links", () => {
    render(<Navigation items={items} label="Main" />);
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(3);
  });

  it("marks the current path as active", () => {
    render(<Navigation items={items} currentPath="/c/fashion" />);
    expect(screen.getByRole("link", { name: "Fashion" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Electronics" })).not.toHaveAttribute("aria-current");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Navigation items={items} />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
