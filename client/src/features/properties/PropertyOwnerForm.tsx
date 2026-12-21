import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import { AddOwnerForm } from "./common/AddOwnerForm";
import { OwnerRow } from "./common/OwnerRow";

type RightType = "PROPRIEDADE" | "USUFRUTO" | "NUA_PROPRIEDADE";

export function PropertyOwnerForm({ familyId, propertyId }: { familyId: string; propertyId: string }) {
  const trpcUtils = trpc.useUtils();
  const refresh = () => {
    trpcUtils.properties.owners.invalidate({ propertyId });
    trpcUtils.companies.list.invalidate({ familyId });
    trpcUtils.companies.getDetails.invalidate();
    trpcUtils.families.getManagedWealth.invalidate();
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
    onSuccess: () => { refresh(); setPersonId(""); setCompanyId(""); setPercentage("100"); toast.success("Titularidade vinculada."); },
    onError,
  });
  const updateOwner = trpc.properties.updateOwner.useMutation({
    onSuccess: () => { refresh(); setEditingId(null); toast.success("Titularidade atualizada."); },
    onError,
  });
  const removeOwner = trpc.properties.removeOwner.useMutation({
    onSuccess: () => { refresh(); toast.success("Titularidade removida."); },
    onError,
  });

  const rows = owners.data ?? [];
  const total = rows.reduce((sum, row) => sum + Number(row.ownershipPercentage), 0);
  const remaining = Math.max(0, Math.round((100 - total) * 100) / 100);
  const isFull = remaining <= 0;

  if (!people.data?.length && !companies.data?.length) {
    return <p className="mt-3 text-xs text-lucathi-gray">Cadastre uma pessoa ou sociedade antes de informar a titularidade.</p>;
  }

  return (
    <div className="mt-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-lucathi-navy">Propriedade do Imóvel</span>
        <span className={remaining > 0 ? "font-semibold text-status-warning-text" : "font-semibold text-status-success-text"}>
          {total}% vinculado{remaining > 0 ? ` · falta ${remaining}%` : " · 100%"}
        </span>
      </div>
      {rows.length ? (
        <div className="space-y-1.5">
          {rows.map(row => (
            <OwnerRow
              key={row.id} row={row} people={people.data ?? []} companies={companies.data ?? []}
              editingId={editingId} setEditingId={setEditingId} editPercentage={editPercentage}
              setEditPercentage={setEditPercentage} editRightType={editRightType} setEditRightType={setEditRightType}
              updateOwner={updateOwner} propertyId={propertyId} removeOwner={removeOwner}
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
          familyId={familyId} propertyId={propertyId} people={people.data ?? []} companies={companies.data ?? []}
          ownerKind={ownerKind} setOwnerKind={setOwnerKind} personId={personId} setPersonId={setPersonId}
          companyId={companyId} setCompanyId={setCompanyId} percentage={percentage} setPercentage={setPercentage}
          rightType={rightType} setRightType={setRightType} addOwner={addOwner} isFull={isFull}
        />
      )}
    </div>
  );
}
