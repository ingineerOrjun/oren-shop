import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { ProductGallery } from "./product-gallery";

const images = [
  { url: "https://picsum.photos/seed/a/600", alt: "Front view" },
  { url: "https://picsum.photos/seed/b/600", alt: "Side view" },
  { url: "https://picsum.photos/seed/c/600", alt: "Back view" },
];

describe("ProductGallery", () => {
  it("renders a tablist of thumbnails with the first selected", () => {
    render(<ProductGallery images={images} />);
    expect(screen.getByRole("tablist", { name: "Product images" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Image 1 of 3" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("changes the main image when a thumbnail is chosen", async () => {
    const user = userEvent.setup();
    render(<ProductGallery images={images} />);
    expect(screen.getByAltText("Front view")).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Image 2 of 3" }));
    expect(screen.getByAltText("Side view")).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<ProductGallery images={images} />);
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
