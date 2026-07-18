import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { MobileNav } from "./mobile-nav";

const items = [
  { label: "Electronics", href: "/c/electronics" },
  { label: "Fashion", href: "/c/fashion" },
];

describe("MobileNav", () => {
  it("is closed initially and opens on trigger click", async () => {
    const user = userEvent.setup();
    render(<MobileNav items={items} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Mobile" })).toBeInTheDocument();
  });

  it("closes on Escape", async () => {
    const user = userEvent.setup();
    render(<MobileNav items={items} />);
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("has no accessibility violations when open", async () => {
    const user = userEvent.setup();
    const { container } = render(<MobileNav items={items} />);
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
