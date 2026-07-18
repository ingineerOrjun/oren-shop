import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { createRef } from "react";
import { describe, expect, it } from "vitest";

import { Divider } from "./divider";

describe("Divider", () => {
  it("renders a decorative horizontal hairline by default (hidden from a11y tree)", () => {
    const { container } = render(<Divider />);
    const el = container.firstChild as HTMLElement;
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.className).toContain("h-px");
    expect(el.className).toContain("bg-border");
  });

  it("exposes role=separator when not decorative", () => {
    render(<Divider decorative={false} />);
    const el = screen.getByRole("separator");
    expect(el.getAttribute("aria-orientation")).toBe("horizontal");
  });

  it("renders vertical orientation", () => {
    render(<Divider decorative={false} orientation="vertical" />);
    const el = screen.getByRole("separator");
    expect(el.getAttribute("aria-orientation")).toBe("vertical");
    expect(el.className).toContain("w-px");
  });

  it("renders a centered label with decorative lines", () => {
    render(<Divider label="or" />);
    const el = screen.getByRole("separator");
    expect(el).toHaveTextContent("or");
  });

  it("forwards ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Divider ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it("has no accessibility violations (plain, vertical, labeled)", async () => {
    const { container } = render(
      <>
        <Divider />
        <Divider decorative={false} orientation="vertical" />
        <Divider label="or" />
      </>,
    );
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
