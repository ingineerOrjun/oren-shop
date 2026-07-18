import { fireEvent, render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

function Wrapped() {
  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger aria-label="Help" />
        <TooltipContent>More info</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

describe("Tooltip", () => {
  it("reveals content on focus", async () => {
    render(<Wrapped />);
    const trigger = screen.getByRole("button", { name: "Help" });
    fireEvent.focus(trigger);
    expect(await screen.findByRole("tooltip")).toHaveTextContent("More info");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Wrapped />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
