import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Field } from "./field";
import { Input } from "./input";

describe("Field", () => {
  it("associates the label with the control", () => {
    render(
      <Field label="Email">
        <Input type="email" />
      </Field>,
    );
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
  });

  it("wires the description via aria-describedby", () => {
    render(
      <Field label="Email" description="We never share it.">
        <Input type="email" />
      </Field>,
    );
    const input = screen.getByLabelText("Email");
    const describedby = input.getAttribute("aria-describedby");
    expect(describedby).toBeTruthy();
    expect(document.getElementById(describedby!.split(" ")[0])).toHaveTextContent(
      "We never share it.",
    );
  });

  it("marks invalid and announces the error when error is set", () => {
    render(
      <Field label="Email" error="Email is required">
        <Input type="email" />
      </Field>,
    );
    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Email is required");
    expect(input.getAttribute("aria-describedby")).toContain(alert.id);
  });

  it("adds required semantics", () => {
    render(
      <Field label="Email" required>
        <Input type="email" />
      </Field>,
    );
    expect(screen.getByLabelText(/Email/)).toHaveAttribute("aria-required", "true");
  });

  it("has no accessibility violations (with error)", async () => {
    const { container } = render(
      <Field label="Email" description="Used for order updates." error="Required">
        <Input type="email" />
      </Field>,
    );
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
