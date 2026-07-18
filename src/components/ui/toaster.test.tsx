import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { ThemeProvider } from "@/components/theme-provider";

import { Toaster, toast } from "./toaster";

describe("Toaster", () => {
  it("displays a fired toast message", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider attribute="class">
        <Toaster />
        <button type="button" onClick={() => toast("Added to cart")}>
          Add
        </button>
      </ThemeProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(await screen.findByText("Added to cart")).toBeInTheDocument();
  });
});
