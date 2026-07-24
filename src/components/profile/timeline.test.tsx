import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { buildOrderTimeline } from "@/domain/order";

import { Timeline } from "./timeline";

describe("Timeline", () => {
  it("renders a step per timeline entry and marks the current one", () => {
    render(<Timeline steps={buildOrderTimeline("shipped")} />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(7); // pending → delivered
    const current = items.find((li) => li.getAttribute("aria-current") === "step");
    expect(current).toHaveTextContent("Shipped");
  });

  it("renders timestamps when present", () => {
    render(<Timeline steps={buildOrderTimeline("confirmed", { pending: "Jul 19, 10:00" })} />);
    expect(screen.getByText("Jul 19, 10:00")).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Timeline steps={buildOrderTimeline("processing")} />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
