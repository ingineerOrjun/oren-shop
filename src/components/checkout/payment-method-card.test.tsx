import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import { PAYMENT_METHODS } from "@/domain/payment";

import { PaymentMethodCard } from "./payment-method-card";

const cod = PAYMENT_METHODS.find((m) => m.id === "cod")!;
const esewa = PAYMENT_METHODS.find((m) => m.id === "esewa")!; // unavailable

describe("PaymentMethodCard", () => {
  it("renders a labelled radio and selects on click", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<PaymentMethodCard method={cod} name="pay" selected={false} onSelect={onSelect} />);
    const radio = screen.getByRole("radio", { name: /cash on delivery/i });
    await user.click(radio);
    expect(onSelect).toHaveBeenCalledWith("cod");
  });

  it("disables unavailable methods", () => {
    render(<PaymentMethodCard method={esewa} name="pay" selected={false} />);
    expect(screen.getByRole("radio", { name: /esewa/i })).toBeDisabled();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div role="radiogroup" aria-label="Payment method">
        <PaymentMethodCard method={cod} name="pay" selected onSelect={() => {}} />
      </div>,
    );
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
