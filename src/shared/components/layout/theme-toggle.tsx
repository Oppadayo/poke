"use client";

import { Moon, Sun } from "lucide-react";
import { messages } from "@/shared/i18n";
import { usePreferences } from "@/shared/preferences/preferences-store";
import { Button } from "@/shared/components/ui/button";

export function ThemeToggle() {
  const setTheme = usePreferences((state) => state.setTheme);

  return (
    <Button
      variant="ghost"
      className="size-10 md:size-9"
      aria-label={messages.shell.toggleTheme}
      title={messages.shell.toggleTheme}
      onClick={() =>
        setTheme(
          document.documentElement.classList.contains("dark")
            ? "light"
            : "dark",
        )
      }
    >
      <Sun aria-hidden className="hidden dark:block" />
      <Moon aria-hidden className="dark:hidden" />
    </Button>
  );
}
