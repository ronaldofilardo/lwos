import { LogOut } from "lucide-react";
import { useLocation, useRoute } from "wouter";
import { isClient } from "@shared/domain/permissions";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { hasBirthdaysThisWeek } from "@/features/birthdays/birthday-formatters";
import { trpc } from "@/lib/trpc";
import { AppShellSidebar } from "./AppShellSidebar";
import { MobileNavSheet } from "./MobileNavSheet";
import { filterNavItemsForUser } from "./navigation";
import { ThemeToggle } from "./ThemeToggle";

function useActiveFamilyId() {
  const [matchFamily, paramsFamily] = useRoute("/familias/:familyId");
  const [matchClientFamily, paramsClientFamily] = useRoute("/minha-familia/:familyId");
  if (matchFamily) return paramsFamily?.familyId ?? "";
  if (matchClientFamily) return paramsClientFamily?.familyId ?? "";
  return "";
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [pathname, navigate] = useLocation();
  const { user, logout } = useAuth();
  const isClientRole = isClient(user?.role);
  const birthdays = trpc.birthdays.list.useQuery(undefined, {
    enabled: user?.role === "SOCIO",
    refetchInterval: 60 * 60 * 1000,
  });
  const familyId = useActiveFamilyId();
  const family = trpc.families.get.useQuery({ familyId }, { enabled: Boolean(familyId) });
  const navEntries = filterNavItemsForUser(user);

  return (
    <div className="min-h-screen bg-lucathi-canvas text-lucathi-ink">
      {!isClientRole && (
        <AppShellSidebar
          navEntries={navEntries} pathname={pathname} projectTitle={family.data?.name}
          hasWeeklyBirthdays={hasBirthdaysThisWeek(birthdays.data ?? [])} onNavigate={navigate}
        />
      )}
      <main className={!isClientRole ? "lg:ml-64" : ""}>
        <header className="flex min-h-20 items-center justify-between border-b border-lucathi-line bg-card/85 px-5 backdrop-blur lg:px-10">
          <MobileNavSheet user={user ?? null} />
          <div className="ml-auto flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium">{user?.name || "Usuário"}</p>
              <p className="text-xs text-lucathi-gray">{user?.role || "CLIENTE"}</p>
            </div>
            <ThemeToggle />
            <Button variant="outline" size="icon" onClick={logout} aria-label="Sair">
              <LogOut className="size-4" />
            </Button>
          </div>
        </header>
        <div className="mx-auto max-w-7xl px-5 py-8 lg:px-10">{children}</div>
      </main>
    </div>
  );
}
