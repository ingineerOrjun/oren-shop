import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import type { ShippingAddress } from "../domain/address";
import { AddressForm } from "./address-form";

const VALID: ShippingAddress = {
  fullName: "Aarav Sharma",
  email: "aarav@example.com",
  phone: "+977 98-1234-5678",
  province: "Bagmati",
  district: "Kathmandu",
  municipality: "Kathmandu",
  ward: "10",
  street: "Baneshwor",
  landmark: "Near City Hall",
};

describe("AddressForm", () => {
  it("has no accessibility violations", async () => {
    const { container } = render(<AddressForm onComplete={vi.fn()} />);
    expect((await axe(container)).violations).toHaveLength(0);
  });

  it("shows validation errors on empty submit and does not complete", async () => {
    const onComplete = vi.fn();
    const user = userEvent.setup();
    render(<AddressForm onComplete={onComplete} submitLabel="Continue" />);

    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(onComplete).not.toHaveBeenCalled();
    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
  });

  it("emits a normalized address on valid submit", async () => {
    const onComplete = vi.fn();
    const user = userEvent.setup();
    // Pre-fill via defaultValue so we don't have to drive the Radix Select in jsdom.
    render(<AddressForm defaultValue={VALID} submitLabel="Continue" onComplete={onComplete} />);

    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(onComplete).toHaveBeenCalledTimes(1);
    const emitted = onComplete.mock.calls[0][0] as ShippingAddress;
    expect(emitted.phone).toBe("9812345678"); // normalized from "+977 98-1234-5678"
    expect(emitted.province).toBe("Bagmati");
    expect(emitted.municipality).toBe("Kathmandu");
  });
});
