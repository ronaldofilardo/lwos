import { useAuth } from "@/_core/hooks/useAuth";
import { BrandMark } from "./BrandMark";
import { LoginForm } from "./LoginForm";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { loading, isAuthenticated } = useAuth();
  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center overflow-hidden bg-lucathi-deep p-6 text-white">
        <section className="relative w-full max-w-md overflow-hidden rounded-[30px] border border-white/10 bg-card/[0.06] p-10 shadow-2xl">
          <div className="absolute -right-14 -top-14 size-52 rotate-45 border border-white/10" />
          <BrandMark variant="negative" />
          <p className="font-subtitle mt-14 text-xs font-semibold uppercase tracking-[0.18em] text-white/55">
            Ambiente confidencial
          </p>
          <h1 className="mt-3 font-display text-4xl">Preparando o seu acesso.</h1>
          <p className="mt-4 text-sm leading-6 text-white/65">
            Verificando permissões e preservando a integridade das informações familiares.
          </p>
          <div className="mt-8 h-px w-24 bg-card/35" />
        </section>
      </main>
    );
  }
  if (isAuthenticated) return <>{children}</>;
  return <LoginForm />;
}
