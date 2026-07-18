import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";

import { Container } from "./container";

describe("Container", () => {
  it("renders children", () => {
    render(<Container>hello</Container>);
    expect(screen.getByText("hello")).toBeInTheDocument();
  });

  it("defaults to the content max-width", () => {
    render(<Container data-testid="c">x</Container>);
    const el = screen.getByTestId("c");
    expect(el.className).toContain("max-w-[1280px]");
    expect(el.className).toContain("mx-auto");
  });

  it("applies the wide size variant", () => {
    render(
      <Container size="wide" data-testid="c">
        x
      </Container>,
    );
    expect(screen.getByTestId("c").className).toContain("max-w-[1440px]");
  });

  it("applies the prose size variant", () => {
    render(
      <Container size="prose" data-testid="c">
        x
      </Container>,
    );
    expect(screen.getByTestId("c").className).toContain("max-w-[72ch]");
  });

  it("merges custom className without dropping variant classes", () => {
    render(
      <Container className="bg-muted" data-testid="c">
        x
      </Container>,
    );
    const el = screen.getByTestId("c");
    expect(el.className).toContain("bg-muted");
    expect(el.className).toContain("max-w-[1280px]");
  });

  it("forwards ref to the underlying element", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Container ref={ref}>x</Container>);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it("projects width onto a semantic element via asChild", () => {
    render(
      <Container asChild size="content">
        <main data-testid="c">x</main>
      </Container>,
    );
    const el = screen.getByTestId("c");
    expect(el.tagName).toBe("MAIN");
    expect(el.className).toContain("max-w-[1280px]");
  });
});
