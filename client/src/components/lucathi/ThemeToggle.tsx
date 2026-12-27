import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/contexts/ThemeContext";

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

/**
 * Alterna entre modo claro e escuro. O ícone exibe a ação disponível
 * (Sol no modo escuro = ir para claro; Lua no modo claro = ir para escuro),
 * alinhado ao aria-label e ao title.
 */
export function ThemeToggle({ className, showLabel = false }: ThemeToggleProps) {
  const { resolvedTheme, setTheme, switchable } = useTheme();
  if (!switchable) return null;

  const isDark = resolvedTheme === "dark";
  const nextLabel = isDark ? "Modo claro" : "Modo escuro";
  const actionLabel = isDark ? "Mudar para modo claro" : "Mudar para modo escuro";

  return (
    <Button
      variant="outline"
      size={showLabel ? "default" : "icon"}
      className={className}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={actionLabel}
      title={actionLabel}
    >
      {isDark ? <Sun className="size-4" aria-hidden="true" /> : <Moon className="size-4" aria-hidden="true" />}
      {showLabel ? <span>{nextLabel}</span> : null}
    </Button>
  );
}
