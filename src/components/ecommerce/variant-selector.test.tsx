import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import * as React from "react";
import { describe, expect, it } from "vitest";

import { VariantSelector, type VariantGroup } from "./variant-selector";

const groups: VariantGroup[] = [
  {
    name: "Size",
    options: [
      { label: "S", value: "s" },
      { label: "M", value: "m" },
      { label: "L", value: "l", available: false },
    ],
  },
];

function Controlled() {
  const [value, setValue] = React.useState<Record<string, string>>({ Size: "s" });
  return (
    <VariantSelector
      groups={groups}
      value={value}
      onChange={(name, v) => setValue((prev) => ({ ...prev, [name]: v }))}
    />
  );
}

describe("VariantSelector", () => {
  it("renders a labelled radiogroup with the current selection", () => {
    render(<Controlled />);
    expect(screen.getByRole("radiogroup", { name: "Size" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Size: S" })).toHaveAttribute("aria-checked", "true");
  });

  it("selects another option on click", async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    await user.click(screen.getByRole("radio", { name: "Size: M" }));
    expect(screen.getByRole("radio", { name: "Size: M" })).toHaveAttribute("aria-checked", "true");
  });

  it("disables unavailable options", () => {
    render(<Controlled />);
    expect(screen.getByRole("radio", { name: /Size: L/ })).toBeDisabled();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Controlled />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
