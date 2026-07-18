import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Avatar } from "./avatar";

describe("Avatar", () => {
  it("shows initials when there is no image", () => {
    render(<Avatar name="Aarav Sharma" />);
    expect(screen.getByText("AS")).toBeInTheDocument();
  });

  it("derives two initials from a single long name", () => {
    render(<Avatar name="Oren" />);
    expect(screen.getByText("OR")).toBeInTheDocument();
  });

  it("renders an image with the name as alt when src is given", () => {
    render(<Avatar name="Aarav" src="https://picsum.photos/seed/a/64" />);
    expect(screen.getByAltText("Aarav")).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Avatar name="Aarav Sharma" />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
