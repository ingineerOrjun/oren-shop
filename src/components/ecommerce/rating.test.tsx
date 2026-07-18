import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Rating } from "./rating";

describe("Rating", () => {
  it("exposes the rating and review count as an accessible image", () => {
    render(<Rating value={4.3} count={128} />);
    expect(
      screen.getByRole("img", { name: "Rated 4.3 out of 5 (128 reviews)" }),
    ).toBeInTheDocument();
  });

  it("uses the singular for a single review and clamps out-of-range values", () => {
    render(<Rating value={7} count={1} />);
    expect(screen.getByRole("img", { name: "Rated 5.0 out of 5 (1 review)" })).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Rating value={3.5} count={20} showValue />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
