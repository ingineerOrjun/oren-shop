import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { ErrorState } from "./error-state";

describe("ErrorState", () => {
  it("announces the error and shows a recovery action", () => {
    render(
      <ErrorState
        title="Couldn't load products"
        description="Check your connection."
        action={<button type="button">Retry</button>}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't load products");
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("uses sensible defaults", () => {
    render(<ErrorState />);
    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<ErrorState variant="page" />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
