import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import { CouponInput } from "./coupon-input";

describe("CouponInput", () => {
  it("applies a trimmed code", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    render(<CouponInput onApply={onApply} />);
    await user.type(screen.getByLabelText("Coupon code"), "  DASHAIN10  ");
    await user.click(screen.getByRole("button", { name: "Apply" }));
    expect(onApply).toHaveBeenCalledWith("DASHAIN10");
  });

  it("shows the applied state with a remove action", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(<CouponInput appliedCode="DASHAIN10" onRemove={onRemove} />);
    expect(screen.getByText("DASHAIN10")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Remove coupon DASHAIN10" }));
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it("announces an invalid coupon", () => {
    render(<CouponInput status="invalid" error="That coupon has expired." />);
    expect(screen.getByRole("alert")).toHaveTextContent("That coupon has expired.");
    expect(screen.getByLabelText("Coupon code")).toHaveAttribute("aria-invalid", "true");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<CouponInput />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
