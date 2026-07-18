import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Checkbox } from "./checkbox";
import { Label } from "./label";

describe("Checkbox", () => {
  it("toggles on click and is labelled", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Checkbox id="terms" />
        <Label htmlFor="terms">Accept terms</Label>
      </div>,
    );
    const box = screen.getByRole("checkbox", { name: "Accept terms" });
    expect(box).toHaveAttribute("aria-checked", "false");
    await user.click(box);
    expect(box).toHaveAttribute("aria-checked", "true");
  });

  it("honors disabled", () => {
    render(<Checkbox aria-label="x" disabled />);
    expect(screen.getByRole("checkbox")).toBeDisabled();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <Checkbox id="t" />
        <Label htmlFor="t">Accept</Label>
      </div>,
    );
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
