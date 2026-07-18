import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import * as React from "react";
import { describe, expect, it } from "vitest";

import { QuantitySelector } from "./quantity-selector";

function Controlled({ min, max, start = 1 }: { min?: number; max?: number; start?: number }) {
  const [value, setValue] = React.useState(start);
  return <QuantitySelector value={value} onValueChange={setValue} min={min} max={max} />;
}

describe("QuantitySelector", () => {
  it("increments and decrements within bounds", async () => {
    const user = userEvent.setup();
    render(<Controlled min={1} max={3} start={1} />);
    const spin = screen.getByRole("spinbutton", { name: "Quantity" });
    expect(screen.getByRole("button", { name: "Decrease quantity" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Increase quantity" }));
    expect(spin).toHaveValue("2");
    await user.click(screen.getByRole("button", { name: "Increase quantity" }));
    expect(spin).toHaveValue("3");
    expect(screen.getByRole("button", { name: "Increase quantity" })).toBeDisabled();
  });

  it("clamps direct entry above max", async () => {
    const user = userEvent.setup();
    render(<Controlled min={1} max={5} start={1} />);
    const spin = screen.getByRole("spinbutton", { name: "Quantity" });
    await user.clear(spin);
    await user.type(spin, "9");
    expect(spin).toHaveValue("5");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Controlled />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
