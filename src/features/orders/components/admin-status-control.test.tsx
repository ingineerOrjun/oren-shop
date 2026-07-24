import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { AdminStatusControl } from "./admin-status-control";

describe("AdminStatusControl", () => {
  it("shows a button per legal next status", () => {
    render(<AdminStatusControl orderNumber="ORN-2026-AAA111" status="confirmed" />);
    // confirmed → processing | cancelled
    expect(screen.getByRole("button", { name: /mark processing/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cancel order/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /mark shipped/i })).not.toBeInTheDocument();
  });

  it("offers only refund after delivery", () => {
    render(<AdminStatusControl orderNumber="ORN-2026-AAA111" status="delivered" />);
    expect(screen.getByRole("button", { name: /mark refunded/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /cancel order/i })).not.toBeInTheDocument();
  });

  it("shows no controls for a terminal order", () => {
    render(<AdminStatusControl orderNumber="ORN-2026-AAA111" status="cancelled" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText(/no further changes/i)).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<AdminStatusControl orderNumber="ORN-2026-AAA111" status="packed" />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
