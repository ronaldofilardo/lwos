import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { errorMessage } from "@/lib/trpcError";
import { parsePercentual } from "@shared/validation";
import { propertyOwnerFieldCopy as copy } from "./propertyFieldCopy";
import { OwnerRow } from "./common/OwnerRow";
import { AddOwnerForm } from "./common/AddOwnerForm";

type RightType = "PROPRIEDADE" | "USUFRUTO" | "NUA_PROPRIEDADE";

const rightTypeLabels: Record<RightType, string> = {
  PROPRIEDADE: "Propriedade",
  USUFRUTO: "Usufruto",
  NUA_PROPRIEDADE: "Nua-propriedade",
};

const selectClass = "h-9 w-full rounded-md border border-input bg-background px-2 text-xs";

export function PropertyOwnerForm({
  familyId,
  propertyId,
}: {
  familyId: string;
  propertyId: string;
}) {
  const utils = trpc.useUtils();
  const refresh = () => {
    utils.properties.owners.invalidate({ propertyId });
    utils.companies.list.invalidate({ familyId });
    utils.companies.getDetails.invalidate();
    utils.families.getManagedWealth.invalidate();
  };

  const people = trpc.people.list.useQuery({ familyId });
  const companies = trpc.companies.list.useQuery({ familyId });
  const owners = trpc.properties.owners.useQuery({ propertyId });

  const [ownerKind, setOwnerKind] = useState<"PESSOA" | "SOCIEDADE">("PESSOA");
  const [personId, setPersonId] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [percentage, setPercentage] = useState("100");
  const [rightType, setRightType] = useState<RightType>("PROPRIEDADE");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPercentage, setEditPercentage] = useState("");
  const [editRightType, setEditRightType] = useState<RightType>("PROPRIEDADE");

  const onError = (error: unknown) => toast.error(errorMessage(error));
  const addOwner = trpc.properties.addOwner.useMutation({
    onSuccess: () => {
      refresh();
      setPersonId("");
      setCompanyId("");
      setPercentage("100");
      toast.success("Titularidade vinculada.");
    },
    onError,
  });
  const updateOwner = trpc.properties.updateOwner.useMutation({
    onSuccess: () => {
      refresh();
      setEditingId(null);
      toast.success("Titularidade atualizada.");
    },
    onError,
  });
  const removeOwner = trpc.properties.removeOwner.useMutation({
    onSuccess: () => {
      refresh();
      toast.success("Titularidade removida.");
    },
    onError,
  });

  const rows = owners.data ?? [];
  const total = rows.reduce((sum, row) => sum + Number(row.ownershipPercentage), 0);
  const remaining = Math.max(0, Math.round((100 - total) * 100) / 100);
  const isFull = remaining <= 0;

  const startEdit = (row: (typeof rows)[number]) => {
    setEditingId(row.id);
    setEditPercentage(String(row.ownershipPercentage));
    setEditRightType(row.rightType as RightType);
  };

  const ownerLabel = (row: { personId: string | null; companyId: string | null }) => {
    if (row.companyId) {
      const company = companies.data?.find(c => c.id === row.companyId);
      return company?.legalName ?? "Sociedade";
    }
    const person = people.data?.find(p => p.id === row.personId);
    return person?.fullName ?? "Pessoa removida";
  };

  if (!people.data?.length && !companies.data?.length) {
    return (
      <p className="mt-3 text-xs text-lucathi-gray">
        Cadastre uma pessoa ou sociedade antes de informar a titularidade.
      </p>
    );
  }

  return (
    <div className="mt-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-lucathi-navy">Propriedade do Imóvel</span>
        <span
          className={
            remaining > 0
              ? "font-semibold text-status-warning-text"
              : "font-semibold text-status-success-text"
          }
        >
          {total}% vinculado
          {remaining > 0 ? ` · falta ${remaining}%` : " · 100%"}
        </span>
      </div>

      {rows.length ? (
        <div className="space-y-1.5">
          {rows.map(row => (
            <OwnerRow
              key={row.id}
              row={row}
              people={people.data ?? []}
              companies={companies.data ?? []}
              editingId={editingId}
              setEditingId={setEditingId}
              editPercentage={editPercentage}
              setEditPercentage={setEditPercentage}
              editRightType={editRightType}
              setEditRightType={setEditRightType}
              updateOwner={updateOwner}
              propertyId={propertyId}
              removeOwner={removeOwner}
            />
          ))}
        </div>
      ) : (
        <p className="text-xs text-lucathi-gray">Nenhum membro vinculado a este imóvel.</p>
      )}

      {isFull ? (
        <p className="text-xs font-semibold text-status-success-text">
          Propriedade completa (100%) – não é possível adicionar novos proprietários.
        </p>
      ) : (
        <AddOwnerForm
          familyId={familyId}
          propertyId={propertyId}
          people={people.data ?? []}
          companies={companies.data ?? []}
          ownerKind={ownerKind}
          setOwnerKind={setOwnerKind}
          personId={personId}
          setPersonId={setPersonId}
          companyId={companyId}
          setCompanyId={setCompanyId}
          percentage={percentage}
          setPercentage={setPercentage}
          rightType={rightType}
          setRightType={setRightType}
          addOwner={addOwner}
          isFull={isFull}
        />
      )}
    </div>
  );
}