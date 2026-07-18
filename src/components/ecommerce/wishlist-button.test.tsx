import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import { WishlistButton } from "./wishlist-button";

describe("WishlistButton", () => {
  it("reflects and toggles pressed state", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(<WishlistButton active={false} onToggle={onToggle} />);
    const btn = screen.getByRole("button", { name: "Add to wishlist" });
    expect(btn).toHaveAttribute("aria-pressed", "false");
    await user.click(btn);
    expect(onToggle).toHaveBeenCalledWith(true);
  });

  it("labels the active state for removal", () => {
    render(<WishlistButton active onToggle={() => {}} />);
    const btn = screen.getByRole("button", { name: "Remove from wishlist" });
    expect(btn).toHaveAttribute("aria-pressed", "true");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<WishlistButton active={false} onToggle={() => {}} />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
