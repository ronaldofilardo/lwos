import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

/** Chave única de persistência (deve casar com o script anti-FOUC em client/index.html). */
export const THEME_STORAGE_KEY = "lucathi-theme";

const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";

/** Valida valor vindo do localStorage; retorna null se inválido. */
export function normalizeTheme(value: string | null | undefined): Theme | null {
  return value === "light" || value === "dark" || value === "system" ? value : null;
}

/** Resolve o tema efetivo: `system` depende da preferência do SO. */
export function resolveTheme(theme: Theme, systemPrefersDark: boolean): ResolvedTheme {
  if (theme === "system") return systemPrefersDark ? "dark" : "light";
  return theme;
}

/** Aplica/remove a classe `.dark` no root (idempotente). */
export function applyThemeClass(root: Element | null, resolved: ResolvedTheme): void {
  root?.classList.toggle("dark", resolved === "dark");
}

interface ThemeContextType {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
  switchable: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  switchable?: boolean;
}

export function ThemeProvider({
  children,
  defaultTheme = "system",
  switchable = false,
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === "undefined") return defaultTheme;
    try {
      return normalizeTheme(window.localStorage.getItem(THEME_STORAGE_KEY)) ?? defaultTheme;
    } catch {
      return defaultTheme;
    }
  });

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
    return window.matchMedia(DARK_SCHEME_QUERY).matches;
  });

  // Acompanha a preferência do SO enquanto o tema for `system`.
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia(DARK_SCHEME_QUERY);
    const onChange = (event: MediaQueryListEvent) => setSystemPrefersDark(event.matches);
    setSystemPrefersDark(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const resolvedTheme = resolveTheme(theme, systemPrefersDark);

  // Espelha o tema resolvido no <html> — é o que liga os tokens .dark e o variant dark:.
  useEffect(() => {
    applyThemeClass(document.documentElement, resolvedTheme);
  }, [resolvedTheme]);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // storage indisponível (modo privado) — tema vale só para a sessão
    }
  }, []);

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, switchable }),
    [theme, resolvedTheme, setTheme, switchable],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
