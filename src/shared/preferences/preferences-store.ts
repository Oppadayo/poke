import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  defaultPreferences,
  normalizePreferences,
  PREFERENCES_KEY,
  type Preferences,
  type Theme,
} from "./preferences";

interface PreferencesStore extends Preferences {
  setTheme: (theme: Theme) => void;
  toggleSidebar: () => void;
}

/** Hydrated by `PreferencesSync`, so the first render matches the server. */
export const usePreferences = create<PreferencesStore>()(
  persist(
    (set) => ({
      ...defaultPreferences,
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
    }),
    {
      name: PREFERENCES_KEY,
      skipHydration: true,
      partialize: ({ theme, sidebarCollapsed }) => ({
        theme,
        sidebarCollapsed,
      }),
      merge: (stored, current) => ({
        ...current,
        ...normalizePreferences(stored),
      }),
    },
  ),
);
