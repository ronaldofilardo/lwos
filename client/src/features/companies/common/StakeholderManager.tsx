import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import { parseNumeroPtBR } from "@shared/validation";
import { usePercentInput } from "@/shared/hooks/useMoneyInput";
import { StakeholderValues } from "../StakeholderValues";
import {
  computeStakeholderValues,
  toNumberOrNull,
  type CompanyTotals,
} from "@shared/domain/company-valuation";

type Person = { id: string; fullName: string };

interface StakeholderManagerProps {
  companyId: string;
  familyId: string;
  people: Person[];
  totals: CompanyTotals;
  international: boolean;
}

export function StakeholderManager({
  companyId,
  familyId,
  people,
  totals,
  international,
}: StakeholderManagerProps) {
  const utils = trpc.useUtils();
  const refresh = () => utils.companies.stakeholders.invalidate({ companyId });
  const stakeholders = trpc.companies.stakeholders.useQuery({ companyId });

  const [personId, setPersonId] = useState("");
  const [externalName, setExternalName] = useState("");
  const [externalCpf, setExternalCpf] = useState("");
  const [percentage, setPercentage] = useState("");

  const { inputProps: percentInputProps } = usePercentInput(
    percentage,
    setPercentage,
    { showPercentSign: false, placeholder: "0,00" }
  );

  const onError = (error: unknown) => toast.error(errorMessage(error));
  const add = trpc.companies.addStakeholder.useMutation({
    onSuccess: () => {
      refresh();
      setPersonId("");
      setExternalName("");
      setExternalCpf("");
      setPercentage("");
      toast.success("Participação societária registrada.");
    },
    onError,
  });
  const remove = trpc.companies.removeStakeholder.useMutation({
    onSuccess: () => {
      refresh();
      toast.success("Participação removida.");
    },
    onError,
  });
  const updateStakeholder = trpc.companies.updateStakeholder.useMutation({
    onSuccess: () => {
      refresh();
      toast.success("Participação atualizada.");
    },
    onError,
  });
  const requestExternalDoc = trpc.documents.create.useMutation({
    onSuccess: () => {
      utils.documents.list.invalidate({ familyId });
      toast.success(
        "Requisito de documento pessoal criado para o sócio não-membro da família."
      );
    },
    onError,
  });

  const rows = stakeholders.data ?? [];
  const total = (rows ?? []).reduce(
    (sum, row) => sum + Number(row.percentage || 0),
    0
  );
  const remaining = Math.max(0, Math.round((100 - total) * 100) / 100);

  return (
    <div className="mt-3 space-y-2 border-t border-lucathi-line/60 pt-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-lucathi-navy">Participações ({rows.length})</span>
        <span className="font-mono text-status-danger-text">
          {remaining > 0 ? `Faltam ${remaining.toFixed(2)}%` : "100%"}
        </span>
      </div>
      {rows.length > 0 ? (
        <div className="space-y-2">
          {rows.map(row => {
            const values = computeStakeholderValues(row.percentage, totals);
            const person = people.find(p => p.id === row.personId);
            return (
              <div
                key={row.id}
                className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-lucathi-line/60 bg-card p-2"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-lucathi-navy">
                    {person ? person.fullName : row.externalName ?? "Não-membro"}
                  </p>
                  {!person ? (
                    <button
                      type="button"
                      aria-label="Doc pessoal"
                      className="text-[11px] text-status-info-text hover:underline"
                      onClick={() =>
                        requestExternalDoc.mutate({
                          familyId,
                          entityType: "SOCIEDADE",
                          entityId: companyId,
                          category: "DOCUMENTO_PESSOAL",
                        })
                      }
                    >
                      Doc pessoal
                    </button>
                  ) : null}
                  <button
                    type="button"
                    aria-label="Remover participação"
                    className="ml-auto rounded px-1.5 py-0.5 text-status-danger-text hover:bg-status-danger-bg"
                    disabled={remove.isPending}
                    onClick={() =>
                      remove.mutate({ companyId, stakeholderId: row.id })
                    }
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
                <StakeholderValues
                  values={values}
                  international={international}
                  className="mt-1 text-lucathi-gray"
                />
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-lucathi-gray">Nenhuma participação registrada.</p>
      )}

      {remaining > 0 ? (
        <>
          <div className="grid gap-2 md:grid-cols-3">
            <LabeledField label="Membro da família">
              {id => (
                <select
                  id={id}
                  value={personId}
                  onChange={e => {
                    setPersonId(e.target.value);
                    if (e.target.value) {
                      setExternalName("");
                      setExternalCpf("");
                    }
                  }}
                  className="h-9 w-full rounded-md border border-input bg-background px-2 text-xs"
                >
                  <option value="">Selecione</option>
                  {(people ?? []).map(item => (
                    <option key={item.id} value={item.id}>
                      {item.fullName}
                    </option>
                  ))}
                </select>
              )}
            </LabeledField>
            <LabeledField label="Não-membro (nome completo)">
              {id => (
                <Input
                  id={id}
                  value={externalName}
                  onChange={e => {
                    setExternalName(e.target.value);
                    if (e.target.value) setPersonId("");
                  }}
                  placeholder="Ex.: João da Silva"
                  className="h-9 text-xs"
                  disabled={Boolean(personId)}
                />
              )}
            </LabeledField>
            <LabeledField label="CPF (opcional)">
              {id => (
                <Input
                  id={id}
                  value={externalCpf}
                  onChange={e => {
                    setExternalCpf(e.target.value);
                    if (e.target.value) setPersonId("");
                  }}
                  placeholder="000.000.000-00"
                  className="h-9 text-xs"
                  disabled={Boolean(personId)}
                />
              )}
            </LabeledField>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <LabeledField label="Participação (%)" className="w-40">
              {id => (
                <Input
                  id={id}
                  {...percentInputProps}
                  className="h-9 text-xs"
                />
              )}
            </LabeledField>
            <Button
              size="sm"
              disabled={(!personId && !externalName) || !percentage || add.isPending}
              onClick={() =>
                add.mutate({
                  companyId,
                  personId: personId || undefined,
                  externalName: externalName || undefined,
                  externalCpf: externalCpf || undefined,
                  percentage: parseNumeroPtBR(percentage) ?? Number(percentage),
                })
              }
              className="h-9"
            >
              {add.isPending ? "Adicionando…" : "Adicionar"}
            </Button>
          </div>
        </>
      ) : null}
    </div>
  );
}