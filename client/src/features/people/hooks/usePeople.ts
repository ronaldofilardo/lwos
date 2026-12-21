import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import type { PersonFormSubmit } from "@/features/people/common/PersonForm";

export function usePeople(familyId: string) {
  const trpcUtils = trpc.useUtils();
  const list = trpc.people.list.useQuery({ familyId });

  const create = trpc.people.create.useMutation({
    onSuccess: () => {
      trpcUtils.people.list.invalidate({ familyId });
      trpcUtils.documents.list.invalidate({ familyId });
      trpcUtils.certidoes.list.invalidate({ familyId });
      trpcUtils.certidoes.summary.invalidate({ familyId });
      toast.success("Pessoa cadastrada e requisitos documentais criados.");
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const addPerson = async (payload: PersonFormSubmit) => create.mutateAsync({ familyId, ...payload });

  const update = trpc.people.update.useMutation({
    onSuccess: result => {
      trpcUtils.people.list.invalidate({ familyId });
      trpcUtils.documents.list.invalidate({ familyId });
      toast.success(
        result.migratedFiles > 0
          ? `Pessoa atualizada. ${result.migratedFiles} arquivo(s) movido(s) de pasta.`
          : "Pessoa atualizada."
      );
    },
    onError: error => toast.error(errorMessage(error)),
  });
  const updatePerson = async (payload: PersonFormSubmit & { personId: string }) =>
    update.mutateAsync({ familyId, ...payload });

  const remove = trpc.people.remove.useMutation({
    onSuccess: result => {
      trpcUtils.people.list.invalidate({ familyId });
      trpcUtils.documents.list.invalidate({ familyId });
      toast.success(
        result.archivedDocuments > 0
          ? `Pessoa excluída. ${result.archivedDocuments} documento(s) arquivado(s).`
          : "Pessoa excluída."
      );
    },
    onError: error => toast.error(errorMessage(error)),
  });
  const removePerson = (personId: string) => remove.mutateAsync({ familyId, personId });

  const setPrimary = trpc.people.setPrimaryContact.useMutation({
    onSuccess: result => {
      trpcUtils.people.list.invalidate({ familyId });
      trpcUtils.documents.list.invalidate({ familyId });
      toast.success(
        result.migratedFiles > 0
          ? `Titular atualizado. ${result.migratedFiles} arquivo(s) movido(s) de pasta.`
          : "Titular da família atualizado."
      );
    },
    onError: error => toast.error(errorMessage(error)),
  });
  const markPrimary = (personId: string) => setPrimary.mutateAsync({ familyId, personId });

  return {
    people: list.data ?? [], loading: list.isLoading,
    addPerson, creating: create.isPending,
    updatePerson, updating: update.isPending,
    removePerson, removing: remove.isPending,
    markPrimary, markingPrimary: setPrimary.isPending,
  };
}
