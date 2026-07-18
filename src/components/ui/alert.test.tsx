import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Alert, AlertDescription, AlertTitle } from "./alert";

describe("Alert", () => {
  it("renders title and description", () => {
    render(
      <Alert variant="info">
        <AlertTitle>Heads up</AlertTitle>
        <AlertDescription>Delivery may take longer during festivals.</AlertDescription>
      </Alert>,
    );
    expect(screen.getByText("Heads up")).toBeInTheDocument();
    expect(screen.getByText(/Delivery may take longer/)).toBeInTheDocument();
  });

  it("uses assertive role for error/warning and polite for info/success", () => {
    const { rerender } = render(<Alert variant="error">Failed</Alert>);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    rerender(<Alert variant="info">Note</Alert>);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Alert variant="warning">
        <AlertTitle>Low stock</AlertTitle>
        <AlertDescription>Only 2 left.</AlertDescription>
      </Alert>,
    );
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
