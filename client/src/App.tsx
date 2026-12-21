import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";
import { Suspense, lazy } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AppShell } from "@/components/lucathi/AppShell";
import { AuthGate } from "@/components/lucathi/AuthGate";
import { RoleGate } from "@/components/lucathi/RoleGate";

const NotFound = lazy(() => import("@/pages/NotFound"));
const Home = lazy(() => import("./pages/Home"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const FamilyPage = lazy(() => import("@/features/families/FamilyPage").then(mod => ({ default: mod.FamilyPage })));
const FamilyWorkspacePage = lazy(() => import("@/features/families/FamilyWorkspacePage").then(mod => ({ default: mod.FamilyWorkspacePage })));
const ClientPortalPage = lazy(() => import("@/features/portal/ClientPortalPage").then(mod => ({ default: mod.ClientPortalPage })));
const PlaceholderPage = lazy(() => import("./pages/PlaceholderPage").then(mod => ({ default: mod.PlaceholderPage })));
const PrimeiroAcesso = lazy(() => import("./pages/PrimeiroAcesso"));
const Interesse = lazy(() => import("./pages/Interesse"));
const Leads = lazy(() => import("./pages/Leads"));
const ClientFamilyPage = lazy(() => import("./pages/ClientFamilyPage"));
const ClientFamilyIndex = lazy(() => import("./pages/ClientFamilyPage").then(mod => ({ default: mod.ClientFamilyIndex })));
const BirthdaysPage = lazy(() => import("@/features/birthdays/BirthdaysPage").then(mod => ({ default: mod.BirthdaysPage })));
const SetupPage = lazy(() => import("@/features/setup/SetupPage").then(mod => ({ default: mod.SetupPage })));

function PageLoader() {
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      <span className="sr-only">Carregando...</span>
    </div>
  );
}

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Suspense fallback={<PageLoader />}>
      <Switch>
        <Route path={"/"}>{() => <AuthGate><AppShell><Home /></AppShell></AuthGate>}</Route>
        <Route path={"/primeiro-acesso"}>{() => <PrimeiroAcesso />}</Route>
        <Route path={"/interesse"}>{() => <Interesse />}</Route>
        <Route path={"/dashboard"}>{() => <AuthGate><RoleGate allow={["SOCIO", "ANALISTA", "CLIENTE"]}><AppShell><Dashboard /></AppShell></RoleGate></AuthGate>}</Route>
        <Route path={"/interessados"}>{() => <AuthGate><RoleGate allow={["SOCIO"]}><AppShell><Leads /></AppShell></RoleGate></AuthGate>}</Route>
        <Route path={"/portal/:token"} component={ClientPortalPage} />
        <Route path={"/minha-familia/:familyId"}>{() => <AuthGate><AppShell><ClientFamilyPage /></AppShell></AuthGate>}</Route>
        <Route path={"/minha-familia"}>{() => <AuthGate><AppShell><ClientFamilyIndex /></AppShell></AuthGate>}</Route>
        <Route path={"/familias/:familyId"}>{() => <AuthGate><RoleGate allow={["SOCIO", "ANALISTA"]}><AppShell><FamilyWorkspacePage /></AppShell></RoleGate></AuthGate>}</Route>
        <Route path={"/familias"}>{() => <AuthGate><RoleGate allow={["SOCIO", "ANALISTA"]}><AppShell><FamilyPage /></AppShell></RoleGate></AuthGate>}</Route>
        <Route path={"/patrimonio"}>{() => <AppShell><PlaceholderPage title="Patrimônio" description="Imóveis, gravames, sociedades e integralizações já possuem contratos de servidor e receberão a camada operacional nesta rota." /></AppShell>}</Route>
        <Route path={"/aniversarios"}>{() => <AuthGate><RoleGate allow={["SOCIO"]}><AppShell><BirthdaysPage /></AppShell></RoleGate></AuthGate>}</Route>
        <Route path={"/setup"}>{() => <AuthGate><RoleGate allow={["ADMIN", "SOCIO"]}><AppShell><SetupPage /></AppShell></RoleGate></AuthGate>}</Route>
        <Route path={"/relatorios"}>{() => <AppShell><PlaceholderPage title="Relatórios" description="Em breve: relatórios gerenciais, patrimoniais e sucessórios estarão disponíveis nesta rota." /></AppShell>}</Route>
        <Route path={"/404"} component={NotFound} />
        {/* Final fallback route */}
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

// NOTE: About Theme
// - O tema (light/dark/system) é resolvido em ThemeContext.tsx e espelhado como
//   classe `.dark` no <html>; as cores trocam só via tokens do index.css.
// - Preferência persistida em localStorage (anti-FOUC: script em client/index.html).
// - Componentes NÃO usam `dark:` fora de components/ui/ — ver scripts/check-design-tokens.ts.

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="system"
        switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
