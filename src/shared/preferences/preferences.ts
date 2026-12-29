export const themes = ["light", "dark", "system"] as const;
export type Theme = (typeof themes)[number];

export interface Preferences {
  theme: Theme;
  sidebarCollapsed: boolean;
}

export const PREFERENCES_KEY = "poke:preferences";

export const defaultPreferences: Preferences = {
  theme: "system",
  sidebarCollapsed: false,
};

/** Browser storage is editable by the user, so unknown values are discarded. */
export function normalizePreferences(stored: unknown): Preferences {
  const { theme, sidebarCollapsed } = (stored ?? {}) as Partial<Preferences>;
  return {
    theme:
      themes.find((option) => option === theme) ?? defaultPreferences.theme,
    sidebarCollapsed: sidebarCollapsed === true,
  };
}

export function isDarkTheme(theme: Theme, systemPrefersDark: boolean): boolean {
  return theme === "dark" || (theme === "system" && systemPrefersDark);
}

/**
 * Runs in <head> before the first paint. Mirrors `normalizePreferences` and
 * `isDarkTheme` for the shape written by the Zustand persist middleware.
 */
export const preferencesScript = `(function(){var p={};try{p=(JSON.parse(localStorage.getItem("${PREFERENCES_KEY}"))||{}).state||{}}catch(e){}var r=document.documentElement;var d=p.theme==="dark"||(p.theme!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);r.classList.toggle("dark",d);r.dataset.sidebar=p.sidebarCollapsed===true?"collapsed":"expanded"})()`;
