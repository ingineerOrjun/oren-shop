import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { createRef } from "react";
import { describe, expect, it } from "vitest";

import { Section } from "./section";

describe("Section", () => {
  it("renders a semantic <section> by default", () => {
    render(<Section data-testid="s">x</Section>);
    expect(screen.getByTestId("s").tagName).toBe("SECTION");
  });

  it("applies default md spacing", () => {
    render(<Section data-testid="s">x</Section>);
    expect(screen.getByTestId("s").className).toContain("py-12");
  });

  it("applies lg spacing variant", () => {
    render(
      <Section spacing="lg" data-testid="s">
        x
      </Section>,
    );
    expect(screen.getByTestId("s").className).toContain("py-16");
  });

  it("renders as a different element via asChild", () => {
    render(
      <Section asChild data-testid="s">
        <div>x</div>
      </Section>,
    );
    expect(screen.getByTestId("s").tagName).toBe("DIV");
  });

  it("forwards ref", () => {
    const ref = createRef<HTMLElement>();
    render(<Section ref={ref}>x</Section>);
    expect(ref.current?.tagName).toBe("SECTION");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Section aria-label="Featured">content</Section>,
    );
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
