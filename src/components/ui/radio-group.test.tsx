import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Label } from "./label";
import { RadioGroup, RadioGroupItem } from "./radio-group";

function PaymentRadios() {
  return (
    <RadioGroup aria-label="Payment method" defaultValue="cod">
      <div>
        <RadioGroupItem id="cod" value="cod" />
        <Label htmlFor="cod">Cash on delivery</Label>
      </div>
      <div>
        <RadioGroupItem id="khalti" value="khalti" />
        <Label htmlFor="khalti">Khalti</Label>
      </div>
    </RadioGroup>
  );
}

describe("RadioGroup", () => {
  it("renders a labelled group with the default selected", () => {
    render(<PaymentRadios />);
    expect(screen.getByRole("radiogroup", { name: "Payment method" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Cash on delivery" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("changes selection on click", async () => {
    const user = userEvent.setup();
    render(<PaymentRadios />);
    await user.click(screen.getByRole("radio", { name: "Khalti" }));
    expect(screen.getByRole("radio", { name: "Khalti" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Cash on delivery" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<PaymentRadios />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
