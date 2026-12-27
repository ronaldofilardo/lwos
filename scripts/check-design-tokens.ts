#!/usr/bin/env tsx
/**
 * Design Token Regression Check
 *
 * Falha se encontrar:
 * 1. Paleta Tailwind de cor direta (bg-red-500, text-blue-600, etc.) em features/pages/components (exceto ui/)
 * 2. Valores hex hardcoded fora de index.css
 * 3. Padrões de dark mode (`.dark`, `dark:`, classList) fora dos arquivos permitidos:
 *    - components/ui/ (base shadcn, já pulada acima)
 *    - client/src/index.css (tokens .dark + @custom-variant)
 *    - ThemeContext.tsx (motor do tema)
 *    Observação: features/páginas NÃO usam dark: — trocam via tokens CSS (token-first).
 * 4. Superfícies light-only sólidas fora de ui/ e index.css (bg-white, text-black,
 *    bg-black sólido, border-white sólido) — translúcidos de overlay (bg-black/50,
 *    border-white/10) são permitidos.
 * 5. filter: brightness/invert no BrandMark
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname, relative, sep } from "node:path";

const ROOT = "client/src";
const ALLOWED_UI_DIR = join("client", "src", "components", "ui") + sep;
const ALLOWED_CSS = join("client", "src", "index.css");
const ALLOWED_THEME_CONTEXT = join("client", "src", "contexts", "ThemeContext.tsx");

// Paleta Tailwind real (não tokens semânticos shadcn)
const TAILWIND_PALETTE = [
  "red", "amber", "emerald", "green", "lime", "yellow", "orange",
  "rose", "pink", "fuchsia", "purple", "violet", "indigo", "blue",
  "sky", "cyan", "teal", "slate", "gray", "zinc", "neutral", "stone",
  "warm", "cool"
];

const TAILWIND_COLOR_PATTERN = new RegExp(
  `\\b(bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|shadow|accent|divide|placeholder)-(${TAILWIND_PALETTE.join("|")})-(50|100|200|300|400|500|600|700|800|900|950)\\b`,
  "g"
);

// Valores de cor literais (hex, rgb/rgba, hsl/hsla, oklch)
const LITERAL_COLOR_PATTERN = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(/g;

// Dark mode patterns (regra 3 — só fora dos arquivos permitidos)
const DARK_PATTERNS = [
  /\bdark:/g,
  /\.\bdark\b/g,
  /classList\.(?:add|remove|toggle|replace)\([^)]*["']dark["']/g,
  /prefers-color-scheme\s*:\s*dark/g,
];

// Arquivos com permissão para dark patterns (além de components/ui/)
function hasDarkPermission(file: string): boolean {
  const normalizedFile = file.replace(/\\/g, sep);
  return isAllowedCssFile(file) || normalizedFile === ALLOWED_THEME_CONTEXT;
}

// Superfícies light-only sólidas proibidas (regra 4)
// Translúcidos (bg-black/50, border-white/10) são overlays legítimos.
const LIGHT_SURFACE_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\bbg-white(?![\w/])/g, label: "bg-white sólido fora de ui/ — usar bg-card/bg-background" },
  { pattern: /\btext-black(?![\w/])/g, label: "text-black fora de ui/ — usar text-foreground" },
  { pattern: /\bbg-black(?![\w/])/g, label: "bg-black sólido fora de ui/ — usar token semântico" },
  { pattern: /\bborder-white(?![\w/])/g, label: "border-white sólido fora de ui/ — usar token semântico" },
  { pattern: /\bborder-black(?![\w/])/g, label: "border-black sólido fora de ui/ — usar token semântico" },
];

function isCommentLine(line: string): boolean {
  const trimmed = line.trimStart();
  return trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*");
}

// BrandMark filter anti-pattern
const BRANDMARK_FILTER_PATTERN = /filter\s*:\s*["']?[^"']*invert\(|\binvert-100\b/g;

function getFiles(dir: string, exts: string[] = [".tsx", ".ts", ".css"]): string[] {
  const files: string[] = [];
  function walk(d: string) {
    for (const entry of readdirSync(d)) {
      const full = join(d, entry);
      const stat = statSync(full);
      if (stat.isDirectory()) {
        if (!entry.startsWith(".") && entry !== "node_modules") walk(full);
      } else if (exts.includes(extname(full))) {
        files.push(full);
      }
    }
  }
  walk(dir);
  return files;
}

function isAllowedUiFile(file: string): boolean {
  const normalizedFile = file.replace(/\\/g, sep);
  const normalizedAllowed = ALLOWED_UI_DIR.replace(/\\/g, sep);
  return normalizedFile.startsWith(normalizedAllowed);
}

function isAllowedCssFile(file: string): boolean {
  const normalizedFile = file.replace(/\\/g, sep);
  const normalizedAllowed = ALLOWED_CSS.replace(/\\/g, sep);
  return normalizedFile === normalizedAllowed;
}

function checkFile(file: string, content: string): string[] {
  const errors: string[] = [];
  const rel = relative(process.cwd(), file);

  // Skip ui folder entirely - it's the shadcn base with dark mode variants
  if (isAllowedUiFile(file)) {
    return errors;
  }

  const lines = content.split("\n");

  // 1. Tailwind palette colors
  lines.forEach((line, index) => {
    if (isCommentLine(line)) return;
    const paletteMatches = line.match(TAILWIND_COLOR_PATTERN);
    for (const m of paletteMatches ?? []) {
      errors.push(`${rel}:${index + 1}: Tailwind palette class "${m}" não permitida — usar tokens semânticos`);
    }
  });

  // 2. Literal colors (skip index.css where tokens are defined)
  if (!isAllowedCssFile(file)) {
    lines.forEach((line, index) => {
      if (isCommentLine(line)) return;
      const colorMatches = line.match(LITERAL_COLOR_PATTERN);
      for (const h of colorMatches ?? []) {
        errors.push(`${rel}:${index + 1}: Cor literal "${h}" hardcoded — usar token CSS`);
      }
    });
  }

  // 3. Dark mode — permitido apenas em index.css, ThemeContext e components/ui/
  if (!hasDarkPermission(file)) {
    for (const pattern of DARK_PATTERNS) {
      lines.forEach((line, index) => {
        if (isCommentLine(line)) return;
        const matches = line.match(pattern);
        for (const m of matches ?? []) {
          errors.push(
            `${rel}:${index + 1}: Dark mode pattern "${m}" fora do escopo permitido — usar tokens CSS (troca via .dark no index.css; dark: só em components/ui/)`,
          );
        }
      });
    }
  }

  // 4. Superfícies light-only sólidas — fora de ui/ e index.css
  if (!isAllowedCssFile(file)) {
    for (const { pattern, label } of LIGHT_SURFACE_PATTERNS) {
      lines.forEach((line, index) => {
        if (isCommentLine(line)) return;
        const matches = line.match(pattern);
        for (const m of matches ?? []) {
          errors.push(`${rel}:${index + 1}: "${m}" — ${label}`);
        }
      });
    }
  }

  // 5. BrandMark filter
  if (file.includes("BrandMark")) {
    lines.forEach((line, index) => {
      if (isCommentLine(line)) return;
      const filterMatches = line.match(BRANDMARK_FILTER_PATTERN);
      for (const m of filterMatches ?? []) {
        errors.push(`${rel}:${index + 1}: BrandMark usa "${m}" — usar variant="negative" com arquivo separado`);
      }
    });
  }

  return errors;
}

function main() {
  console.log("🔍 Verificando design tokens...\n");

  const files = getFiles(ROOT);
  let totalErrors = 0;

  for (const file of files) {
    const content = readFileSync(file, "utf-8");
    const errors = checkFile(file, content);
    for (const err of errors) {
      console.error(`❌ ${err}`);
      totalErrors++;
    }
  }

  if (totalErrors > 0) {
    console.error(`\n❌ Falha: ${totalErrors} violação(ões) de design tokens encontrada(s).`);
    process.exit(1);
  } else {
    console.log("✅ Todas as verificações de design tokens passaram.");
    process.exit(0);
  }
}

main();