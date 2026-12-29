import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { SystemStatus } from "@/modules/overview/presentation/components/system-status";
import { ErrorState } from "@/shared/components/common/error-state";

it("offers a retry when something fails", () => {
  const onRetry = vi.fn();
  render(<ErrorState onRetry={onRetry} />);
  expect(screen.getByRole("alert")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
  expect(onRetry).toHaveBeenCalledOnce();
});

it("describes database availability in text", () => {
  const { rerender } = render(
    <SystemStatus health={{ status: "ok", checks: { database: "up" } }} />,
  );
  expect(screen.getByText("Conectado")).toBeVisible();

  rerender(
    <SystemStatus health={{ status: "error", checks: { database: "down" } }} />,
  );
  expect(screen.getByText("Sem conexão")).toBeVisible();
  expect(screen.getByText(/DATABASE_URL/)).toBeVisible();
});
