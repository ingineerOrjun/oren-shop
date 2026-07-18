import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { createRef } from "react";
import { describe, expect, it } from "vitest";

import { Stack } from "./stack";

describe("Stack", () => {
  it("is a flex column with md gap by default", () => {
    render(<Stack data-testid="s">x</Stack>);
    const el = screen.getByTestId("s");
    expect(el.className).toContain("flex");
    expect(el.className).toContain("flex-col");
    expect(el.className).toContain("gap-4");
  });

  it("supports row direction and custom gap/align/justify", () => {
    render(
      <Stack
        direction="row"
        gap="sm"
        align="center"
        justify="between"
        data-testid="s"
      >
        x
      </Stack>,
    );
    const c = screen.getByTestId("s").className;
    expect(c).toContain("flex-row");
    expect(c).toContain("gap-2");
    expect(c).toContain("items-center");
    expect(c).toContain("justify-between");
  });

  it("wraps when wrap is set", () => {
    render(
      <Stack wrap data-testid="s">
        x
      </Stack>,
    );
    expect(screen.getByTestId("s").className).toContain("flex-wrap");
  });

  it("renders semantic element via asChild", () => {
    render(
      <Stack asChild>
        <ul data-testid="s">
          <li>a</li>
        </ul>
      </Stack>,
    );
    expect(screen.getByTestId("s").tagName).toBe("UL");
  });

  it("forwards ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Stack ref={ref}>x</Stack>);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Stack>content</Stack>);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
