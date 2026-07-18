import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StockBadge } from "./stock-badge";

describe("StockBadge", () => {
  it("shows sold out when not in stock", () => {
    render(<StockBadge inStock={false} />);
    expect(screen.getByText("Sold out")).toBeInTheDocument();
  });

  it("shows low-stock urgency under the threshold", () => {
    render(<StockBadge inStock stockCount={2} />);
    expect(screen.getByText("Only 2 left")).toBeInTheDocument();
  });

  it("shows in stock otherwise", () => {
    render(<StockBadge inStock stockCount={40} />);
    expect(screen.getByText("In stock")).toBeInTheDocument();
  });

  it("treats zero count as sold out", () => {
    render(<StockBadge inStock stockCount={0} />);
    expect(screen.getByText("Sold out")).toBeInTheDocument();
  });
});
