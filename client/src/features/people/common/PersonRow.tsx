import { Crown, Pencil, Trash2 } from "lucide-react";
import { formatDateOnlyBR } from "@shared/validation/datas";
import { formatarIdadeDecimal, isNascimentoValido, idadeDecimal } from "@shared/validation";
import { civilStatusLabels, isMarriedStatus, type Vinculo, type CivilStatus } from "@/features/families/types";
import { Button } from "@/components/ui/button";
import { AlertIndicator } from "@/features/alerts/AlertIndicator";
import { levelFor, reasonsFor } from "@/features/alerts/alerts";
import { VinculoBadge } from "./VinculoBadge";

export type PersonRow = {
  id: string;
  fullName: string;
  vinculo: Vinculo | null;
  civilStatus: string;
  maritalRegime: string;
  taxId: string | null;
  email: string | null;
  phone: string | null;
  birthDate: string | null;
  spouseName: string | null;
  parentPersonId: string | null;
  exSpouseNote: string | null;
  isPrimaryContact: boolean;
  isDependent: boolean;
  addressSameAsPrimary: boolean;
  cep: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  district: string | null;
  city: string | null;
  uf: string | null;
};

interface PersonRowProps {
  person: PersonRow;
  people: PersonRow[];
  bySubject: Record<string, string>;
  reasonsBySubject: Record<string, string[]>;
  canEdit?: boolean;
  onEdit: (person: PersonRow) => void;
  onDelete: (person: PersonRow) => void;
  onSetPrimary: (personId: string) => void;
  markingPrimary: boolean;
}

export function PersonRow({
  person,
  people,
  bySubject,
  reasonsBySubject,
  canEdit: canEditFlag = false,
  onEdit,
  onDelete,
  onSetPrimary,
  markingPrimary,
}: PersonRowProps) {
  const isConjuge = person.vinculo === "CONJUGE";
  const married = !isConjuge && isMarriedStatus(person.civilStatus as CivilStatus);
  const parent = person.vinculo === "NETO" || person.vinculo === "BISNETO"
    ? people.find(p => p.id === person.parentPersonId)?.fullName ?? null
    : null;
  const idade = person.birthDate && isNascimentoValido(person.birthDate)
    ? formatarIdadeDecimal(idadeDecimal(person.birthDate))
    : null;
  const isTitular = Boolean(person.isPrimaryContact || person.vinculo === "TITULAR");

  return (
    <div key={person.id} className="rounded-xl bg-lucathi-mist px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium">{person.fullName}</p>
          <AlertIndicator level={levelFor(bySubject, "PESSOA", person.id)} reasons={reasonsFor(reasonsBySubject, "PESSOA", person.id)} />
          {person.vinculo && person.vinculo !== "TITULAR" ? <VinculoBadge vinculo={person.vinculo} /> : null}
          {person.isDependent ? (
            <span className="inline-flex items-center rounded-full bg-status-neutral-bg px-2.5 py-1 text-xs font-semibold text-status-neutral-text">
              Dependente no IRPF do titular
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-1">
          {isTitular ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-lucathi-navy/10 px-2.5 py-1 text-xs font-semibold text-lucathi-navy">
              <Crown className="size-3.5" /> Titular
            </span>
          ) : canEditFlag ? (
            <Button variant="ghost" size="sm" className="h-auto px-2 py-1 text-xs text-lucathi-gray" disabled={markingPrimary} onClick={() => onSetPrimary(person.id)}>
              Definir como titular
            </Button>
          ) : null}
          {canEditFlag ? (
            <>
              <Button variant="ghost" size="sm" className="h-auto px-2 py-1 text-xs text-lucathi-gray" onClick={() => onEdit(person)}>
                <Pencil className="mr-1 size-3" /> Editar
              </Button>
              <Button variant="ghost" size="sm" className="h-auto px-2 py-1 text-xs text-status-danger-text hover:text-status-danger-text/80" onClick={() => onDelete(person)}>
                <Trash2 className="mr-1 size-3" /> Excluir
              </Button>
            </>
          ) : null}
        </div>
      </div>
      <p className="mt-1 text-xs text-lucathi-gray">CPF {person.taxId || "não informado"}</p>
      {person.email ? <p className="mt-1 text-xs text-lucathi-gray">E-mail – {person.email}</p> : null}
      {person.phone ? <p className="mt-1 text-xs text-lucathi-gray">Tel – {person.phone}</p> : null}
      {person.birthDate ? <p className="mt-1 text-xs text-lucathi-gray">Nascimento – {formatDateOnlyBR(person.birthDate)}</p> : null}
      {idade ? <p className="mt-1 text-xs text-lucathi-gray">Idade – {idade}</p> : null}
      {!isConjuge && person.civilStatus ? (
        <p className="mt-1 text-xs text-lucathi-gray">
          {civilStatusLabels[person.civilStatus as never] ?? person.civilStatus}
          {married ? ` · ${person.maritalRegime}` : ""}
        </p>
      ) : null}
      {parent ? <p className="mt-1 text-xs text-lucathi-gray">Filho(a) de: {parent}</p> : null}
      {married && person.spouseName ? <p className="mt-1 text-xs text-lucathi-gray">Cônjuge: {person.spouseName}</p> : null}
      {person.exSpouseNote ? <p className="mt-2 text-xs italic text-lucathi-gray">Observação: {person.exSpouseNote}</p> : null}
    </div>
  );
}