"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { THEME_KEY as KEY } from "./themeScript";

export type ThemeChoice = "light" | "dark" | "system";


type Ctx = { theme: ThemeChoice; dark: boolean; setTheme: (t: ThemeChoice) => void; toggle: () => void };
const ThemeContext = createContext<Ctx | null>(null);

function systemDark() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeChoice>("system");
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = (localStorage.getItem(KEY) as ThemeChoice | null) ?? "system";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setThemeState(saved);
  }, []);

  useEffect(() => {
    const apply = () => {
      const d = theme === "dark" || (theme === "system" && systemDark());
      document.documentElement.classList.toggle("dark", d);
      setDark(d);
    };
    apply();
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);

  const setTheme = useCallback((t: ThemeChoice) => {
    localStorage.setItem(KEY, t);
    setThemeState(t);
  }, []);
  const toggle = useCallback(() => setTheme(dark ? "light" : "dark"), [dark, setTheme]);

  return <ThemeContext.Provider value={{ theme, dark, setTheme, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme outside ThemeProvider");
  return ctx;
}
