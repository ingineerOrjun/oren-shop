import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Breadcrumb } from "./breadcrumb";

const items = [
  { label: "Home", href: "/" },
  { label: "Electronics", href: "/c/electronics" },
  { label: "Phone X" },
];

describe("Breadcrumb", () => {
  it("renders a labelled navigation landmark", () => {
    render(<Breadcrumb items={items} />);
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
  });

  it("links all but the last item", () => {
    render(<Breadcrumb items={items} />);
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.queryByRole("link", { name: "Phone X" })).not.toBeInTheDocument();
  });

  it("marks the last item as the current page", () => {
    render(<Breadcrumb items={items} />);
    expect(screen.getByText("Phone X")).toHaveAttribute("aria-current", "page");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Breadcrumb items={items} />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
