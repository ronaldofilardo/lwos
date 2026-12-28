import { ShieldCheck } from "lucide-react";
import { FormEvent, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";

export function LoginForm() {
  const { login, register, authError, authPending, refresh } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submitAuth = async (event: FormEvent) => {
    event.preventDefault();
    const ok = mode === "login" ? await login(email, password) : await register(name, email, password);
    if (ok) await refresh();
  };

  return (
    <main className="grid min-h-screen place-items-center bg-lucathi-canvas p-6">
      <section className="w-full max-w-md rounded-2xl border border-lucathi-line bg-card p-8 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <BrandMark />
          <ThemeToggle />
        </div>
        <p className="mt-10 text-xs font-medium text-lucathi-gray">
          Wealth &amp; Legacy Engineering
        </p>
        <h1 className="mt-3 font-display text-4xl text-lucathi-navy">Acesso reservado</h1>
        <p className="mt-4 text-sm leading-6 text-lucathi-gray">
          Entre para acessar informações familiares, patrimoniais e documentais em um ambiente protegido.
        </p>
        <form className="mt-8 space-y-4" onSubmit={submitAuth}>
          {mode === "register" && (
            <div className="space-y-1.5">
              <Label htmlFor="name">Nome</Label>
              <Input id="name" value={name} onChange={event => setName(event.target.value)} required />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Senha</Label>
            <Input id="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={event => setPassword(event.target.value)} required minLength={6} />
          </div>
          {authError && (
            <p role="alert" className="text-sm text-status-danger-text">{authError}</p>
          )}
          <Button type="submit" className="w-full" disabled={authPending}>
            <ShieldCheck className="mr-2 size-4" aria-hidden="true" />
            {mode === "login" ? "Entrar com segurança" : "Criar conta"}
          </Button>
        </form>
        <Button
          type="button"
          variant="link"
          size="sm"
          className="mt-4 h-auto p-0 text-xs font-normal text-lucathi-gray underline underline-offset-2"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
        >
          {mode === "login" ? "Ainda não tem conta? Cadastre-se" : "Já tem conta? Entrar"}
        </Button>
        <a href="/interesse" className="mt-3 block text-xs text-lucathi-gray underline underline-offset-2">
          Ainda não é cliente? Tenho interesse em conhecer a Lucathi
        </a>
      </section>
    </main>
  );
}
