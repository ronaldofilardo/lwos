import { Cake, FileText, Home, LayoutDashboard, Settings2, UserPlus, UsersRound, type LucideIcon } from "lucide-react";
import { canManage, isClient, isPlatformAdmin, Permission, userHasPermission } from "@shared/domain/permissions";
import type { AppRole } from "@shared/domain/roles";

export type NavItem = { label: string; path: string; icon: LucideIcon };

export const navigationItems: readonly NavItem[] = [
  { label: "Home", path: "/", icon: Home },
  { label: "Projetos", path: "/familias", icon: UsersRound },
  { label: "Relatórios", path: "/relatorios", icon: FileText },
  { label: "Aniversários", path: "/aniversarios", icon: Cake },
];

export const clientNavigationItems: readonly NavItem[] = [
  { label: "Início", path: "/dashboard", icon: LayoutDashboard },
  { label: "Minha família", path: "/minha-familia", icon: UsersRound },
];

type NavUser = { role: string } | null | undefined;

export function filterNavItemsForUser(user: NavUser): NavItem[] {
  const role = user?.role as AppRole | undefined;
  if (isClient(role)) return [...clientNavigationItems];

  const actor = role ? { role } : null;
  const result: NavItem[] = [{ label: "Home", path: "/", icon: Home }];
  if (canManage(role)) result.push({ label: "Dashboard", path: "/dashboard", icon: LayoutDashboard });
  if (userHasPermission(actor, Permission.LEAD_LIST)) {
    result.push({ label: "Interessados", path: "/interessados", icon: UserPlus });
  }
  if (isPlatformAdmin(role) || role === "SOCIO") {
    result.push({ label: "Setup", path: "/setup", icon: Settings2 });
  }
  if (canManage(role)) result.push({ label: "Projetos", path: "/familias", icon: UsersRound });
  result.push({ label: "Relatórios", path: "/relatorios", icon: FileText });
  if (role === "SOCIO") result.push({ label: "Aniversários", path: "/aniversarios", icon: Cake });
  return result;
}
