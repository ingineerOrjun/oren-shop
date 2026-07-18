import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { createRef } from "react";
import { describe, expect, it } from "vitest";

import { Grid } from "./grid";

describe("Grid", () => {
  it("is a grid with base cols and md gap by default", () => {
    render(
      <Grid cols={2} data-testid="g">
        x
      </Grid>,
    );
    const el = screen.getByTestId("g");
    expect(el.className).toContain("grid");
    expect(el.className).toContain("grid-cols-2");
    expect(el.className).toContain("gap-4");
  });

  it("applies responsive column counts per breakpoint", () => {
    render(
      <Grid cols={2} md={3} lg={4} data-testid="g">
        x
      </Grid>,
    );
    const c = screen.getByTestId("g").className;
    expect(c).toContain("grid-cols-2");
    expect(c).toContain("md:grid-cols-3");
    expect(c).toContain("lg:grid-cols-4");
  });

  it("applies gap variant", () => {
    render(
      <Grid gap="lg" data-testid="g">
        x
      </Grid>,
    );
    expect(screen.getByTestId("g").className).toContain("gap-6");
  });

  it("renders semantic element via asChild", () => {
    render(
      <Grid asChild>
        <ul data-testid="g">
          <li>a</li>
        </ul>
      </Grid>,
    );
    expect(screen.getByTestId("g").tagName).toBe("UL");
  });

  it("forwards ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Grid ref={ref}>x</Grid>);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Grid cols={3}>
        <div>a</div>
        <div>b</div>
      </Grid>,
    );
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
