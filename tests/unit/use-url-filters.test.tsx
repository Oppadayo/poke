import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useUrlFilters } from "@/shared/hooks/use-url-filters";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));

function Example({ onOpen }: { onOpen: () => void }) {
  const { search, changeSearch } = useUrlFilters();
  return (
    <>
      <input value={search} onChange={(e) => changeSearch(e.target.value)} />
      <a
        href="#record"
        onClick={(event) => {
          event.preventDefault();
          onOpen();
        }}
      >
        Abrir
      </a>
    </>
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  window.history.replaceState(null, "", "/catalog");
});
afterEach(() => vi.useRealTimers());

it("saves the search after a pause in typing", () => {
  render(<Example onOpen={() => {}} />);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "api" } });
  expect(window.location.search).toBe("");
  act(() => vi.advanceTimersByTime(300));
  expect(window.location.search).toBe("?q=api");
});

it("saves a pending search before a link opens, never after", () => {
  let searchWhenOpened = "";
  render(<Example onOpen={() => (searchWhenOpened = location.search)} />);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "api" } });
  fireEvent.click(screen.getByRole("link"));
  expect(searchWhenOpened).toBe("?q=api");

  // A later change of the URL would cancel the navigation.
  const replaceState = vi.spyOn(window.history, "replaceState");
  act(() => vi.advanceTimersByTime(300));
  expect(replaceState).not.toHaveBeenCalled();
});
