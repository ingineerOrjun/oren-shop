import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { CheckoutStepper } from "./checkout-stepper";

const steps = ["Address", "Delivery", "Payment", "Review"];

describe("CheckoutStepper", () => {
  it("marks the current step with aria-current", () => {
    render(<CheckoutStepper steps={steps} current={2} />);
    const items = screen.getAllByRole("listitem");
    expect(items[2]).toHaveAttribute("aria-current", "step");
    expect(items[0]).not.toHaveAttribute("aria-current");
  });

  it("is a labelled navigation landmark", () => {
    render(<CheckoutStepper steps={steps} current={0} />);
    expect(screen.getByRole("navigation", { name: "Checkout progress" })).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<CheckoutStepper steps={steps} current={1} />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
