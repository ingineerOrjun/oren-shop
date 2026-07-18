import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { PriceDisplay } from "./price";

describe("PriceDisplay", () => {
  it("renders the current price", () => {
    render(<PriceDisplay priceInPaisa={129900} />);
    expect(screen.getByText("Rs 1,299")).toBeInTheDocument();
  });

  it("shows the struck compare-at price and percent off when on sale", () => {
    render(<PriceDisplay priceInPaisa={150000} compareAtPaisa={200000} showDiscountPercent />);
    expect(screen.getByText("Rs 1,500")).toBeInTheDocument();
    expect(screen.getByText("Rs 2,000")).toBeInTheDocument();
    expect(screen.getByText("-25%")).toBeInTheDocument();
  });

  it("announces the sale context to screen readers", () => {
    render(<PriceDisplay priceInPaisa={150000} compareAtPaisa={200000} />);
    expect(screen.getByText(/Now Rs 1,500, was Rs 2,000/)).toBeInTheDocument();
  });

  it("does not treat a lower compare-at as a sale", () => {
    render(<PriceDisplay priceInPaisa={200000} compareAtPaisa={150000} />);
    expect(screen.queryByText("Rs 1,500")).not.toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<PriceDisplay priceInPaisa={150000} compareAtPaisa={200000} showDiscountPercent />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
