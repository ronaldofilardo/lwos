import { useState } from "react";
import { KeyRound, Sparkles, UserCheck } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { errorMessage } from "@/lib/trpcError";
import { PropertyOwnerForm } from "./PropertyOwnerForm";
import { AlertIndicator } from "@/features/alerts/AlertIndicator";
import { matriculaAlert } from "./propertyMatriculaAlert";
import { PropertyFormModal, toPropertyFormValues } from "./PropertyFormModal";
import { PropertyHeader } from "./common/PropertyHeader";
import { PropertyValues } from "./common/PropertyValues";
import { PropertyOwnership } from "./common/PropertyOwnership";
import { PropertyEncumbrances } from "./common/PropertyEncumbrances";
import { DeleteConfirmDialog } from "./common/DeleteConfirmDialog";
import type { Property } from "./PropertyRow";

export function PropertyRow({
  familyId,
  property,
  documents = [],
}: {
  familyId: string;
  property: Property;
  documents?: readonly { entityType: string; entityId: string; category: string; status: string }[];
}) {
  const utils = trpc.useUtils();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const owners = trpc.properties.owners.useQuery({ propertyId: property.id });
  const people = trpc.people.list.useQuery({ familyId });

  const refreshWealth = () => {
    utils.companies.list.invalidate({ familyId });
    utils.families.getManagedWealth.invalidate();
  };

  const update = trpc.properties.update.useMutation({
    onSuccess: () => {
      utils.properties.list.invalidate({ familyId });
      refreshWealth();
      setEditing(false);
      toast.success("Imóvel atualizado.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const remove = trpc.properties.remove.useMutation({
    onSuccess: () => {
      utils.properties.list.invalidate({ familyId });
      refreshWealth();
      setConfirmDelete(false);
      toast.success("Imóvel excluído.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const hasUsufruto = owners.data?.some(o => o.rightType === "USUFRUTO");
  const hasNuaPropriedade = owners.data?.some(o => o.rightType === "NUA_PROPRIEDADE");
  const registrationAlert = matriculaAlert(documents, property.id);

  return (
    <div className="space-y-3 rounded-xl border border-lucathi-line/70 bg-lucathi-mist/60 px-4 py-3 transition-all">
      <PropertyHeader
        property={property}
        documents={documents}
        hasUsufruto={hasUsufruto}
        hasNuaPropriedade={hasNuaPropriedade}
        registrationAlert={registrationAlert}
        onEdit={() => setEditing(true)}
        onDelete={() => setConfirmDelete(true)}
      />

      <PropertyValues property={property} />

      {confirmDelete ? (
        <DeleteConfirmDialog
          open={confirmDelete}
          onClose={() => setConfirmDelete(false)}
          onConfirm={() => remove.mutate({ familyId, propertyId: property.id })}
          propertyDescription={property.description}
          isPending={remove.isPending}
        />
      ) : null}

      {editing ? (
        <PropertyFormModal
          title="Editar Imóvel"
          familyId={familyId}
          submitLabel="Salvar alterações"
          initial={toPropertyFormValues(property as Record<string, unknown>)}
          isPending={update.isPending}
          onClose={() => setEditing(false)}
          onSubmit={payload => {
            const { familyId: _ignored, ...rest } = payload;
            update.mutate({ ...rest, propertyId: property.id });
          }}
        />
      ) : null}

      <PropertyOwnership property={property} people={people.data ?? []} owners={owners.data ?? []} />
      <PropertyOwnerForm familyId={familyId} propertyId={property.id} />
      <PropertyEncumbrances property={property} />
    </div>
  );
}