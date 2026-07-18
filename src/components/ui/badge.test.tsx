import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Badge } from "./badge";

describe("Badge", () => {
  it("renders text content", () => {
    render(<Badge>Sale</Badge>);
    expect(screen.getByText("Sale")).toBeInTheDocument();
  });

  it("applies variant styling", () => {
    render(<Badge variant="success">In stock</Badge>);
    expect(screen.getByText("In stock").className).toContain("text-success");
  });

  it("can render as a link via asChild", () => {
    render(
      <Badge asChild>
        <a href="/deals">Deals</a>
      </Badge>,
    );
    expect(screen.getByRole("link", { name: "Deals" })).toHaveAttribute("href", "/deals");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Badge variant="brand">New</Badge>);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
