import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import type { UserProfile } from "@/domain/user";

import { ProfileCard } from "./profile-card";

const user: UserProfile = {
  id: "u1",
  name: "Aarav Sharma",
  email: "aarav@example.com",
  memberSince: "Jul 2026",
};

describe("ProfileCard", () => {
  it("renders name, email, member-since, and avatar initials", () => {
    render(<ProfileCard user={user} />);
    expect(screen.getByRole("heading", { name: "Aarav Sharma" })).toBeInTheDocument();
    expect(screen.getByText("aarav@example.com")).toBeInTheDocument();
    expect(screen.getByText(/Member since Jul 2026/)).toBeInTheDocument();
    expect(screen.getByText("AS")).toBeInTheDocument();
  });

  it("renders an action slot", () => {
    render(<ProfileCard user={user} action={<button type="button">Edit</button>} />);
    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<ProfileCard user={user} />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
