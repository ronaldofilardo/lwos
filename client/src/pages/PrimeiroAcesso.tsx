import { useState } from "react";
import { AlertCircle, Lock, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";

export default function PrimeiroAcesso() {
  const searchParams = new URLSearchParams(window.location.search);
  const token = searchParams.get("token") ?? "";
  const verify = trpc.firstAccess.verifyToken.useQuery({ token }, { enabled: Boolean(token) });
  const setPassword = trpc.firstAccess.setPassword.useMutation({
    onSuccess: () => { window.location.href = "/"; },
    onError: error => toast.error(errorMessage(error)),
  });
  const [password, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  if (!token) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-lucathi-canvas p-6">
        <div className="max-w-md text-center">
          <AlertCircle className="mx-auto size-12 text-status-danger-text" aria-hidden="true" />
          <h1 className="mt-4 font-display text-3xl text-lucathi-navy">Link inválido</h1>
          <p className="mt-2 text-lucathi-gray">Token não fornecido.</p>
        </div>
      </main>
    );
  }
  if (verify.isLoading) {
    return <main className="flex min-h-screen items-center justify-center bg-lucathi-canvas"><p className="text-lucathi-gray">Verificando identidade…</p></main>;
  }
  if (verify.isError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-lucathi-canvas p-6">
        <div className="max-w-md text-center">
          <AlertCircle className="mx-auto size-12 text-status-danger-text" aria-hidden="true" />
          <h1 className="mt-4 font-display text-3xl text-lucathi-navy">Link inválido</h1>
          <p className="mt-2 text-lucathi-gray">{errorMessage(verify.error) || "Não foi possível verificar sua identidade."}</p>
        </div>
      </main>
    );
  }

  const mismatch = password !== confirmPassword && password.length > 0;
  const submit = async () => {
    if (password.length < 6 || password !== confirmPassword) return;
    try {
      await setPassword.mutateAsync({ token, password });
      setShowSuccess(true);
      setTimeout(() => { window.location.href = "/"; }, 2000);
    } catch {
      // erro exibido via onError
    }
  };

  return (
    <main className="min-h-screen bg-lucathi-canvas p-5 md:p-10">
      <div className="mx-auto max-w-md">
        <div className="mb-8 text-center">
          <Lock className="mx-auto size-10 text-lucathi-navy" aria-hidden="true" />
          <h1 className="mt-4 font-display text-3xl text-lucathi-navy">Defina sua senha</h1>
          <p className="mt-2 text-sm text-lucathi-gray">Bem-vindo, <strong>{verify.data?.fullName}</strong></p>
        </div>
        {showSuccess ? (
          <div className="rounded-xl border border-status-success-border bg-status-success-bg p-6 text-center">
            <CheckCircle className="mx-auto size-10 text-status-success-text" aria-hidden="true" />
            <p className="mt-3 font-semibold text-status-success-text">Senha definida com sucesso!</p>
            <p className="mt-1 text-sm text-status-success-text">Redirecionando…</p>
          </div>
        ) : (
          <div className="space-y-4 rounded-2xl border border-lucathi-line bg-card p-6 shadow-sm">
            <div className="space-y-1.5">
              <Label htmlFor="newPassword">Nova senha</Label>
              <Input id="newPassword" type="password" value={password} onChange={event => setNewPassword(event.target.value)} placeholder="Mínimo 6 caracteres" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">Confirmar senha</Label>
              <Input id="confirmPassword" type="password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} placeholder="Repita a senha" />
            </div>
            {mismatch ? <p role="alert" className="text-xs text-status-danger-text">As senhas não coincidem.</p> : null}
            <Button className="w-full" disabled={password.length < 6 || password !== confirmPassword || setPassword.isPending} aria-busy={setPassword.isPending} onClick={submit}>
              {setPassword.isPending ? "Salvando…" : "Definir senha"}
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
