import { formatDateOnlyBR } from "@shared/validation/datas";
import { formatarIdadeDecimal, isNascimentoValido, idadeDecimal } from "@shared/validation";
import { civilStatusLabels, isMarriedStatus, type CivilStatus } from "@/features/families/types";
import { AlertIndicator } from "@/features/alerts/AlertIndicator";
import { levelFor, reasonsFor } from "@/features/alerts/alerts";
import { PersonRowActions } from "./PersonRowActions";
import type { PersonRow as PersonRowModel } from "./personRowTypes";
import { VinculoBadge } from "./VinculoBadge";

export type PersonRow = PersonRowModel;

interface PersonRowProps {
  person: PersonRowModel;
  people: PersonRowModel[];
  bySubject: Record<string, string>;
  reasonsBySubject: Record<string, string[]>;
  canEdit?: boolean;
  onEdit: (person: PersonRowModel) => void;
  onDelete: (person: PersonRowModel) => void;
  onSetPrimary: (personId: string) => void;
  markingPrimary: boolean;
}

function resolvePersonDetails(person: PersonRowModel, people: PersonRowModel[]) {
  const isConjuge = person.vinculo === "CONJUGE";
  const married = !isConjuge && isMarriedStatus(person.civilStatus as CivilStatus);
  const isDescendant = person.vinculo === "NETO" || person.vinculo === "BISNETO";
  const parent = isDescendant
    ? people.find(member => member.id === person.parentPersonId)?.fullName ?? null
    : null;
  const ageText = person.birthDate && isNascimentoValido(person.birthDate)
    ? formatarIdadeDecimal(idadeDecimal(person.birthDate))
    : null;
  const civilLabel = !isConjuge && person.civilStatus
    ? `${civilStatusLabels[person.civilStatus as never] ?? person.civilStatus}${married ? ` · ${person.maritalRegime}` : ""}`
    : null;
  return {
    parent, ageText, civilLabel,
    spouseLabel: married ? person.spouseName : null,
    isTitular: Boolean(person.isPrimaryContact || person.vinculo === "TITULAR"),
  };
}

export function PersonRow({
  person, people, bySubject, reasonsBySubject, canEdit: canEditFlag = false,
  onEdit, onDelete, onSetPrimary, markingPrimary,
}: PersonRowProps) {
  const details = resolvePersonDetails(person, people);
  const metaLines = [
    `CPF ${person.taxId || "não informado"}`,
    person.email && `E-mail – ${person.email}`,
    person.phone && `Tel – ${person.phone}`,
    person.birthDate && `Nascimento – ${formatDateOnlyBR(person.birthDate)}`,
    details.ageText && `Idade – ${details.ageText}`,
    details.civilLabel,
    details.parent && `Filho(a) de: ${details.parent}`,
    details.spouseLabel && `Cônjuge: ${details.spouseLabel}`,
  ].filter(Boolean) as string[];

  return (
    <div key={person.id} className="rounded-xl bg-lucathi-mist px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium">{person.fullName}</p>
          <AlertIndicator level={levelFor(bySubject, "PESSOA", person.id)} reasons={reasonsFor(reasonsBySubject, "PESSOA", person.id)} />
          {person.vinculo && person.vinculo !== "TITULAR" && <VinculoBadge vinculo={person.vinculo} />}
          {person.isDependent && (
            <span className="inline-flex items-center rounded-full bg-status-neutral-bg px-2.5 py-1 text-xs font-semibold text-status-neutral-text">
              Dependente no IRPF do titular
            </span>
          )}
        </div>
        <PersonRowActions
          isTitular={details.isTitular} canEditFlag={canEditFlag} markingPrimary={markingPrimary}
          onSetPrimary={() => onSetPrimary(person.id)} onEdit={() => onEdit(person)} onDelete={() => onDelete(person)}
        />
      </div>
      {metaLines.map(line => <p key={line} className="mt-1 text-xs text-lucathi-gray">{line}</p>)}
      {person.exSpouseNote && <p className="mt-2 text-xs italic text-lucathi-gray">Observação: {person.exSpouseNote}</p>}
    </div>
  );
}
