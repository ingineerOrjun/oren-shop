import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Label } from "./label";
import { Switch } from "./switch";

describe("Switch", () => {
  it("toggles on click and is labelled", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Switch id="notify" />
        <Label htmlFor="notify">Notifications</Label>
      </div>,
    );
    const sw = screen.getByRole("switch", { name: "Notifications" });
    expect(sw).toHaveAttribute("aria-checked", "false");
    await user.click(sw);
    expect(sw).toHaveAttribute("aria-checked", "true");
  });

  it("honors disabled", () => {
    render(<Switch aria-label="x" disabled />);
    expect(screen.getByRole("switch")).toBeDisabled();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <Switch id="s" />
        <Label htmlFor="s">Toggle</Label>
      </div>,
    );
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
