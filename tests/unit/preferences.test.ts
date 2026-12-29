import { describe, expect, it } from "vitest";
import {
  defaultPreferences,
  isDarkTheme,
  normalizePreferences,
} from "@/shared/preferences/preferences";

describe("normalizePreferences", () => {
  it("keeps valid stored values", () => {
    const stored = { theme: "dark", sidebarCollapsed: true };
    expect(normalizePreferences(stored)).toEqual(stored);
  });

  it.each([null, "x", { theme: "neon", sidebarCollapsed: "yes" }])(
    "falls back to the defaults for %j",
    (stored) => {
      expect(normalizePreferences(stored)).toEqual(defaultPreferences);
    },
  );
});

describe("isDarkTheme", () => {
  it("follows the system only when asked to", () => {
    expect(isDarkTheme("system", true)).toBe(true);
    expect(isDarkTheme("system", false)).toBe(false);
    expect(isDarkTheme("light", true)).toBe(false);
    expect(isDarkTheme("dark", false)).toBe(true);
  });
});
