"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { KEYS } from "@/lib/store";

// Accent theme (2026-12-08): 8 professional accent colours. The choice is
// persisted under nigehban-theme-color and applied as data-theme on
// <html>, which drives the --accent-* CSS variables in app/globals.css, so
// the whole app recolours. The boot script in app/layout.tsx sets data-theme
// before paint; this provider keeps React state in sync with it.
export interface ThemeOption { id: string; name: string; hex: string; }
export const THEMES: ThemeOption[] = [
  { id: "emerald", name: "Emerald", hex: "#0E7C6B" },
  { id: "cobalt", name: "Cobalt Blue", hex: "#1D4ED8" },
  { id: "violet", name: "Royal Violet", hex: "#6D28D9" },
  { id: "teal", name: "Teal", hex: "#0F766E" },
  { id: "gold", name: "Amber Gold", hex: "#B45309" },
  { id: "crimson", name: "Crimson", hex: "#BE123C" },
  { id: "slate", name: "Slate Graphite", hex: "#475569" },
  { id: "rose", name: "Rose", hex: "#BE185D" },
];
export const DEFAULT_THEME_ID = "emerald";

const Ctx = createContext<{ theme: ThemeOption; setTheme: (id: string) => void }>({
  theme: THEMES[0],
  setTheme: () => {},
});
export const useTheme = () => useContext(Ctx);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeId] = useState(DEFAULT_THEME_ID);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEYS.themeColor);
      if (saved && THEMES.some((t) => t.id === saved)) {
        setThemeId(saved);
        document.documentElement.dataset.theme = saved;
      }
    } catch { /* storage unavailable: keep the default theme */ }
  }, []);
  const setTheme = useCallback((id: string) => {
    if (!THEMES.some((t) => t.id === id)) return;
    setThemeId(id);
    document.documentElement.dataset.theme = id;
    try { localStorage.setItem(KEYS.themeColor, id); } catch { /* storage unavailable */ }
  }, []);
  const theme = THEMES.find((t) => t.id === themeId) ?? THEMES[0];
  return <Ctx.Provider value={{ theme, setTheme }}>{children}</Ctx.Provider>;
}
