import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { MarkdownText } from "@/shared/components/common/markdown-text";

const url = "https://github.com/me/app/blob/main/README.md";

it.each(["/javascript:alert(1)", "/ms-search:query", "/file://host/share"])(
  "does not turn %s into a link",
  (target) => {
    render(<MarkdownText content={`[texto](${target})`} url={url} />);
    expect(screen.getByText("texto")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  },
);

it("keeps web, e-mail and relative links", () => {
  render(
    <MarkdownText
      content="[a](docs/a.md) [b](mailto:b@x.dev) [c](https://x.dev/)"
      url={url}
    />,
  );
  expect(
    screen.getAllByRole("link").map((link) => link.getAttribute("href")),
  ).toEqual([
    "https://github.com/me/app/blob/main/docs/a.md",
    "mailto:b@x.dev",
    "https://x.dev/",
  ]);
});

it("shows only the text of images without HTTPS", () => {
  render(<MarkdownText content="![logo](http://x.dev/a.png)" url={url} />);
  expect(screen.getByText("logo")).toBeInTheDocument();
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
});

it.each([
  ["quotes", ">".repeat(4_000)],
  ["lists", "- ".repeat(4_000)],
  ["numbered lists", "1. ".repeat(4_000)],
  [
    "indented lists",
    Array.from({ length: 300 }, (_, i) => `${"  ".repeat(i)}- a\n`).join(""),
  ],
])("shows the source of extremely nested %s", (_name, nested) => {
  const start = performance.now();
  const { container } = render(
    <MarkdownText content={`Início\n\n${nested}fim`} />,
  );
  expect(performance.now() - start).toBeLessThan(500);
  expect(container.querySelector("pre")).toHaveTextContent("fim");
});

it("renders long rules and ordinary nesting", () => {
  const { container } = render(
    <MarkdownText content={`${"-".repeat(300)}\n\n> > - a`} />,
  );
  expect(container.querySelector("hr")).toBeInTheDocument();
  expect(container.querySelector("blockquote li")).toHaveTextContent("a");
});
