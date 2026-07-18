import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "./sheet";

function CartSheet() {
  return (
    <Sheet>
      <SheetTrigger>Open cart</SheetTrigger>
      <SheetContent side="right">
        <SheetTitle>Your cart</SheetTitle>
        <SheetDescription>Items ready for checkout.</SheetDescription>
      </SheetContent>
    </Sheet>
  );
}

describe("Sheet", () => {
  it("opens from the trigger with a labelled dialog", async () => {
    const user = userEvent.setup();
    render(<CartSheet />);
    await user.click(screen.getByRole("button", { name: "Open cart" }));
    expect(screen.getByRole("dialog", { name: "Your cart" })).toBeInTheDocument();
  });

  it("closes on Escape", async () => {
    const user = userEvent.setup();
    render(<CartSheet />);
    await user.click(screen.getByRole("button", { name: "Open cart" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("has no accessibility violations when open", async () => {
    const user = userEvent.setup();
    const { container } = render(<CartSheet />);
    await user.click(screen.getByRole("button", { name: "Open cart" }));
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
