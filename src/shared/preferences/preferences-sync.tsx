"use client";

import { useEffect } from "react";
import { isDarkTheme } from "./preferences";
import { usePreferences } from "./preferences-store";

/** Reflects the preferences store on <html>, where the CSS reads them. */
export function PreferencesSync() {
  useEffect(() => {
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const { theme, sidebarCollapsed } = usePreferences.getState();
      const root = document.documentElement;
      root.classList.toggle("dark", isDarkTheme(theme, systemDark.matches));
      root.dataset.sidebar = sidebarCollapsed ? "collapsed" : "expanded";
    };

    const unsubscribe = usePreferences.subscribe(apply);
    systemDark.addEventListener("change", apply);
    void usePreferences.persist.rehydrate();

    return () => {
      unsubscribe();
      systemDark.removeEventListener("change", apply);
    };
  }, []);

  return null;
}
