import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import type { Address } from "@/domain/address";

import { AddressCard } from "./address-card";

const address: Address = {
  id: "a1",
  fullName: "Aarav Sharma",
  phone: "98xxxxxxxx",
  area: "Baneshwor",
  city: "Kathmandu",
  district: "Kathmandu",
  province: "Bagmati",
  landmark: "City Hall",
  isDefault: true,
};

describe("AddressCard", () => {
  it("renders the formatted address, phone, and default badge", () => {
    render(<AddressCard address={address} />);
    expect(screen.getByText("Aarav Sharma")).toBeInTheDocument();
    expect(screen.getByText("Baneshwor, Kathmandu, Kathmandu, Bagmati")).toBeInTheDocument();
    expect(screen.getByText("Default")).toBeInTheDocument();
    expect(screen.getByText(/Near City Hall/)).toBeInTheDocument();
  });

  it("acts as a radio when selectable and fires edit", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onEdit = vi.fn();
    render(
      <AddressCard address={address} selectable selected={false} onSelect={onSelect} onEdit={onEdit} />,
    );
    await user.click(screen.getByRole("radio"));
    expect(onSelect).toHaveBeenCalledOnce();
    await user.click(screen.getByRole("button", { name: "Edit" }));
    expect(onEdit).toHaveBeenCalledOnce();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div role="radiogroup" aria-label="Address">
        <AddressCard address={address} selectable selected onSelect={() => {}} />
      </div>,
    );
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
