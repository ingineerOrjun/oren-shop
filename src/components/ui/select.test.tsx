import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

function DistrictSelect(props: { disabled?: boolean }) {
  return (
    <Select disabled={props.disabled}>
      <SelectTrigger aria-label="District">
        <SelectValue placeholder="Select district" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="ktm">Kathmandu</SelectItem>
        <SelectItem value="pkr">Pokhara</SelectItem>
      </SelectContent>
    </Select>
  );
}

describe("Select", () => {
  it("renders a labelled combobox trigger with placeholder", () => {
    render(<DistrictSelect />);
    const trigger = screen.getByRole("combobox", { name: "District" });
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveTextContent("Select district");
  });

  it("honors disabled", () => {
    render(<DistrictSelect disabled />);
    expect(screen.getByRole("combobox", { name: "District" })).toBeDisabled();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<DistrictSelect />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
