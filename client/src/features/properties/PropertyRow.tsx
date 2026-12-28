import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { errorMessage } from "@/lib/trpcError";
import { PropertyOwnerForm } from "./PropertyOwnerForm";
import { matriculaAlert } from "./propertyMatriculaAlert";
import { PropertyFormModal, toPropertyFormValues } from "./PropertyFormModal";
import { PropertyHeader } from "./common/PropertyHeader";
import { PropertyValues } from "./common/PropertyValues";
import { PropertyOwnership } from "./common/PropertyOwnership";
import { PropertyEncumbrances } from "./common/PropertyEncumbrances";
import { DeleteConfirmDialog } from "./common/DeleteConfirmDialog";
import type { Property } from "./property-types";

export type { Property } from "./property-types";

export function PropertyRow({
  familyId,
  property,
  documents = [],
}: {
  familyId: string;
  property: Property;
  documents?: readonly { entityType: string; entityId: string; category: string; status: string }[];
}) {
  const trpcUtils = trpc.useUtils();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const owners = trpc.properties.owners.useQuery({ propertyId: property.id });
  const people = trpc.people.list.useQuery({ familyId });

  const refreshWealth = () => {
    trpcUtils.companies.list.invalidate({ familyId });
    trpcUtils.families.getManagedWealth.invalidate();
  };

  const update = trpc.properties.update.useMutation({
    onSuccess: () => {
      trpcUtils.properties.list.invalidate({ familyId });
      refreshWealth();
      setEditing(false);
      toast.success("Imóvel atualizado.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const remove = trpc.properties.remove.useMutation({
    onSuccess: () => {
      trpcUtils.properties.list.invalidate({ familyId });
      refreshWealth();
      setConfirmDelete(false);
      toast.success("Imóvel excluído.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const hasUsufruto = Boolean(owners.data?.some(owner => owner.rightType === "USUFRUTO"));
  const hasNuaPropriedade = Boolean(owners.data?.some(owner => owner.rightType === "NUA_PROPRIEDADE"));
  const registrationAlert = matriculaAlert(documents, property.id);

  return (
    <div className="space-y-3 rounded-xl border border-lucathi-line/70 bg-lucathi-mist/60 px-4 py-3 transition-colors">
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
            const rest = { ...payload };
            delete (rest as { familyId?: string }).familyId;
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
