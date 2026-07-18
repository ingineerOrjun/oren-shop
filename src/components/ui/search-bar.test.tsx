import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import { buildSearchUrl, SearchBar } from "./search-bar";

describe("buildSearchUrl", () => {
  it("encodes queries and falls back to /search when empty", () => {
    expect(buildSearchUrl("phone case")).toBe("/search?q=phone%20case");
    expect(buildSearchUrl("   ")).toBe("/search");
  });
});

describe("SearchBar", () => {
  it("is a labelled search form", () => {
    render(<SearchBar />);
    expect(screen.getByRole("search")).toBeInTheDocument();
    expect(screen.getByLabelText("Search products")).toBeInTheDocument();
  });

  it("shows a clear button only after typing and clears on click", async () => {
    const user = userEvent.setup();
    render(<SearchBar />);
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();

    const input = screen.getByRole("searchbox");
    await user.type(input, "shoes");
    expect(input).toHaveValue("shoes");

    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(input).toHaveValue("");
  });

  it("calls onSearch with the trimmed query on submit", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);
    await user.type(screen.getByRole("searchbox"), "  laptop  ");
    await user.keyboard("{Enter}");
    expect(onSearch).toHaveBeenCalledWith("laptop");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<SearchBar />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
