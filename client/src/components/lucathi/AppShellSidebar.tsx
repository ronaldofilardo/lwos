import { BellRing, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark } from "./BrandMark";
import type { filterNavItemsForUser } from "./navigation";

interface AppShellSidebarProps {
  navEntries: ReturnType<typeof filterNavItemsForUser>;
  pathname: string;
  projectTitle?: string;
  hasWeeklyBirthdays: boolean;
  onNavigate: (path: string) => void;
}

export function AppShellSidebar({
  navEntries, pathname, projectTitle, hasWeeklyBirthdays, onNavigate,
}: AppShellSidebarProps) {
  return (
    <aside className="fixed inset-y-0 hidden w-64 flex-col border-r border-lucathi-line bg-card px-5 py-7 lg:flex">
      <BrandMark />
      {projectTitle ? (
        <div className="mt-8 rounded-xl bg-lucathi-mist px-3 py-2">
          <p className="text-[11px] font-medium text-lucathi-gray">Projeto ativo</p>
          <p className="mt-1 truncate text-sm font-medium text-lucathi-navy">{projectTitle}</p>
        </div>
      ) : null}
      <nav className="mt-10 flex-1 space-y-1 overflow-y-auto" aria-label="Navegação principal">
        {navEntries.map(navEntry => {
          const active = pathname === navEntry.path;
          const showBirthdayAlert = navEntry.path === "/aniversarios" && hasWeeklyBirthdays;
          return (
            <Button
              key={navEntry.path}
              variant="ghost"
              onClick={() => onNavigate(navEntry.path)}
              className={`w-full justify-start gap-3 text-lucathi-gray hover:bg-lucathi-mist hover:text-lucathi-navy ${active ? "bg-lucathi-mist font-semibold text-lucathi-navy" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <navEntry.icon className="size-4" aria-hidden="true" />
              {navEntry.label}
              {showBirthdayAlert ? (
                <span className="ml-auto text-status-warning-text" aria-label="Há aniversariantes esta semana" role="img" title="Há aniversariantes esta semana">
                  <BellRing className="size-4" aria-hidden="true" />
                </span>
              ) : null}
            </Button>
          );
        })}
      </nav>
      <div className="mt-4 rounded-2xl bg-lucathi-deep p-4 text-white">
        <Shield className="mb-3 size-4 text-white/75" aria-hidden="true" />
        <p className="text-sm font-medium">Ambiente confidencial</p>
        <p className="mt-1 text-xs text-white/70">Acesso e ações auditados.</p>
      </div>
    </aside>
  );
}
