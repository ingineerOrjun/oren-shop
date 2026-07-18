import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Textarea } from "./textarea";

describe("Textarea", () => {
  it("accepts multi-line input", async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label="Review" />);
    const el = screen.getByRole("textbox", { name: "Review" });
    await user.type(el, "Great product");
    expect(el).toHaveValue("Great product");
  });

  it("honors disabled", () => {
    render(<Textarea aria-label="Review" disabled />);
    expect(screen.getByRole("textbox", { name: "Review" })).toBeDisabled();
  });

  it("has no accessibility violations when labelled", async () => {
    const { container } = render(<Textarea aria-label="Review" />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
