import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Spinner } from "./spinner";

describe("Spinner", () => {
  it("exposes a status role with an accessible label", () => {
    render(<Spinner label="Loading products" />);
    const el = screen.getByRole("status");
    expect(el).toHaveTextContent("Loading products");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Spinner />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
