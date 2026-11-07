import { useState } from "react";
import { DollarSign } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import { useAuth } from "@/_core/hooks/useAuth";
import { ProposalForm } from "./common/ProposalForm";
import { ProposalCard } from "./common/ProposalCard";

const isTeam = (role?: string) => role === "SOCIO" || role === "ANALISTA";

export function FinancialProposalPanel({ familyId }: { familyId: string }) {
  const { user } = useAuth();
  const utils = trpc.useUtils();
  const isTeamFlag = isTeam(user?.role);
  const list = trpc.proposals.list.useQuery({ familyId });

  const update = trpc.proposals.update.useMutation({
    onSuccess: () => {
      utils.proposals.list.invalidate({ familyId });
    },
    onError: error => toast.error(errorMessage(error)),
  });
  const remove = trpc.proposals.remove.useMutation({
    onSuccess: () => {
      utils.proposals.list.invalidate({ familyId });
      toast.success("Proposta excluída.");
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const [editing, setEditing] = useState<{ id: string; scope: string; value: string } | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  return (
    <section className="rounded-2xl border border-lucathi-line bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-lucathi-mist text-lucathi-navy">
          <DollarSign className="size-5" />
        </div>
        <div>
          <h2 className="font-display text-2xl text-lucathi-navy">Proposta Financeira & Honorários</h2>
          <p className="text-sm text-lucathi-gray">Módulo autônomo (separado do LWR técnico) com escopo, valores, aceite e contraproposta.</p>
        </div>
      </div>

      {isTeamFlag ? <ProposalForm familyId={familyId} onCreated={() => {}} /> : null}

      <div className="mt-5 space-y-4">
        {list.data?.map(prop => (
          <ProposalCard
            key={prop.id}
            prop={prop}
            isTeamFlag={isTeamFlag}
            editing={editing}
            setEditing={setEditing}
            deleting={deleting}
            setDeleting={setDeleting}
            update={update}
            remove={remove}
          />
        ))}
        {!list.data?.length ? (
          <p className="text-sm text-lucathi-gray text-center py-4">
            {isTeamFlag
              ? "Nenhuma proposta registrada. Use o formulário acima para criar a primeira."
              : "Nenhuma proposta registrada. Apenas SOCIO ou ANALISTA podem cadastrar propostas."}
          </p>
        ) : null}
      </div>
    </section>
  );
}