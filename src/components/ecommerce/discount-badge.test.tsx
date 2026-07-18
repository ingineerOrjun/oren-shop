import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DiscountBadge } from "./discount-badge";

describe("DiscountBadge", () => {
  it("renders the percent off when discounted", () => {
    render(<DiscountBadge originalPaisa={200000} currentPaisa={150000} />);
    expect(screen.getByText("-25%")).toBeInTheDocument();
  });

  it("renders nothing when there is no discount", () => {
    const { container } = render(
      <DiscountBadge originalPaisa={150000} currentPaisa={150000} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
