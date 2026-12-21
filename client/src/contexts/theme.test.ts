import { describe, expect, it, vi } from "vitest";
import { applyThemeClass, normalizeTheme, resolveTheme } from "./ThemeContext";

describe("normalizeTheme", () => {
  it("aceita os três estados válidos", () => {
    expect(normalizeTheme("light")).toBe("light");
    expect(normalizeTheme("dark")).toBe("dark");
    expect(normalizeTheme("system")).toBe("system");
  });

  it("rejeita valor inválido ou ausente", () => {
    expect(normalizeTheme("blue")).toBeNull();
    expect(normalizeTheme("DARK")).toBeNull();
    expect(normalizeTheme(null)).toBeNull();
    expect(normalizeTheme(undefined)).toBeNull();
  });
});

describe("resolveTheme", () => {
  it("devolve o tema explícito como está", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("`system` segue a preferência do SO", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
  });
});

describe("applyThemeClass", () => {
  function fakeRoot() {
    const classes = new Set<string>();
    return {
      classList: {
        toggle: (name: string, force?: boolean) => {
          const toggleOps = new Map<boolean, () => void>([
            [true, () => classes.add(name)],
            [false, () => classes.delete(name)],
          ]);
          toggleOps.get(Boolean(force))?.();
        },
      },
      has: (name: string) => classes.has(name),
    };
  }

  it("adiciona a classe de tema escuro quando resolvido é dark", () => {
    const root = fakeRoot();
    applyThemeClass(root as unknown as Element, "dark");
    expect(root.has("dark")).toBe(true);
  });

  it("remove a classe de tema escuro quando resolvido é light (idempotente)", () => {
    const root = fakeRoot();
    applyThemeClass(root as unknown as Element, "dark");
    applyThemeClass(root as unknown as Element, "light");
    expect(root.has("dark")).toBe(false);
    applyThemeClass(root as unknown as Element, "light");
    expect(root.has("dark")).toBe(false);
  });

  it("não lança com root nulo", () => {
    const toggle = vi.fn();
    expect(() => applyThemeClass(null, "dark")).not.toThrow();
    expect(toggle).not.toHaveBeenCalled();
  });
});
