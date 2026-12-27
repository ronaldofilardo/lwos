"use client";

import { BellRing, LogOut, Menu } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/formatClasses";
import { filterNavItemsForUser } from "./navigation";
import { ThemeToggle } from "./ThemeToggle";

interface MobileNavSheetProps {
  user: { name: string | null; role: string } | null;
  hasWeeklyBirthdays?: boolean;
}

export function MobileNavSheet({ user, hasWeeklyBirthdays = false }: MobileNavSheetProps) {
  const [pathname, navigate] = useLocation();
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navEntries = filterNavItemsForUser(user);

  return (
    <>
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Abrir menu">
        <Menu className="size-5" aria-hidden="true" />
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-80 border-l border-lucathi-line bg-card shadow-lg lg:hidden">
          <SheetClose className="top-4 right-4" />
          <SheetHeader className="pb-2">
            <SheetTitle className="text-sm font-semibold text-lucathi-navy">Navegação</SheetTitle>
          </SheetHeader>
          <nav className="space-y-1 p-4" aria-label="Menu mobile">
            {navEntries.map(navEntry => {
              const active = pathname === navEntry.path;
              const showBirthdayAlert = navEntry.path === "/aniversarios" && hasWeeklyBirthdays;
              return (
                <Button
                  key={navEntry.path}
                  variant="ghost"
                  onClick={() => { navigate(navEntry.path); setOpen(false); }}
                  className={cn(
                    "w-full justify-start gap-3 text-sm",
                    active ? "bg-lucathi-mist font-semibold text-lucathi-navy" : "text-lucathi-gray hover:bg-lucathi-mist hover:text-lucathi-navy"
                  )}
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
          <div className="mt-auto space-y-3 border-t border-lucathi-line/50 p-4">
            <ThemeToggle className="w-full gap-2" showLabel />
            <Button variant="destructive" onClick={() => { logout(); setOpen(false); }} className="w-full gap-2 text-sm">
              <LogOut className="size-4" aria-hidden="true" /> Sair
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
