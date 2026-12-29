import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import Home from "@/app/page";

it("identifies the application and links to the system status", () => {
  render(<Home />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Poke");
  expect(
    screen.getByRole("link", { name: "Ver status do sistema" }),
  ).toHaveAttribute("href", "/api/health");
});
