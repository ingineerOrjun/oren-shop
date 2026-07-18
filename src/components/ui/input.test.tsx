import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { createRef } from "react";
import { describe, expect, it } from "vitest";

import { Input } from "./input";

describe("Input", () => {
  it("accepts typing", async () => {
    const user = userEvent.setup();
    render(<Input aria-label="Name" />);
    const el = screen.getByRole("textbox", { name: "Name" });
    await user.type(el, "Aarav");
    expect(el).toHaveValue("Aarav");
  });

  it("honors disabled", () => {
    render(<Input aria-label="Name" disabled />);
    expect(screen.getByRole("textbox", { name: "Name" })).toBeDisabled();
  });

  it("forwards ref", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input aria-label="Name" ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it("has no accessibility violations when labelled", async () => {
    const { container } = render(<Input aria-label="Name" />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
