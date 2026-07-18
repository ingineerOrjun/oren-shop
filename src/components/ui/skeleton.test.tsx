import { render } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Skeleton } from "./skeleton";

describe("Skeleton", () => {
  it("is decorative (hidden from a11y tree) and animated", () => {
    const { container } = render(<Skeleton className="h-4 w-24" />);
    const el = container.firstChild as HTMLElement;
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.className).toContain("animate-pulse");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Skeleton className="h-4 w-24" />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
