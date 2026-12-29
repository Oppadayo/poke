"use client";

import { messages } from "@/shared/i18n";
import { themes } from "@/shared/preferences/preferences";
import { usePreferences } from "@/shared/preferences/preferences-store";

export function ThemeField() {
  const theme = usePreferences((state) => state.theme);
  const setTheme = usePreferences((state) => state.setTheme);

  return (
    <fieldset>
      <legend className="mb-2 font-medium">{messages.settings.theme}</legend>
      {themes.map((option) => (
        <label
          key={option}
          className="flex min-h-10 w-fit cursor-pointer items-center gap-3 pr-4"
        >
          <input
            type="radio"
            name="theme"
            value={option}
            checked={theme === option}
            onChange={() => setTheme(option)}
            className="size-4 accent-primary"
          />
          {messages.settings.themes[option]}
        </label>
      ))}
    </fieldset>
  );
}
