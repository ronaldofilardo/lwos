import { useState } from "react";
import { UsersRound, UserPlus } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PersonForm, type PersonFormSubmit } from "./common/PersonForm";
import { usePeople } from "./hooks/usePeople";
import { AlertIndicator } from "@/features/alerts/AlertIndicator";
import { levelFor, reasonsFor } from "@/features/alerts/alerts";
import { useProjectAlerts } from "@/features/alerts/useProjectAlerts";
import { canEdit } from "@shared/domain/permissions";
import { PersonRow, type PersonRow as PersonRowData } from "./common/PersonRow";
import { DeletePersonDialog } from "./common/DeletePersonDialog";
import { VinculoBadge } from "./common/VinculoBadge";

export function PeoplePanel({ familyId }: { familyId: string }) {
  const { user } = useAuth();
  const {
    people,
    loading,
    addPerson,
    creating,
    updatePerson,
    updating,
    removePerson,
    removing,
    markPrimary,
    markingPrimary,
  } = usePeople(familyId);
  const { bySubject, reasonsBySubject } = useProjectAlerts(familyId);
  const canEditFlag = canEdit(user?.role);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<PersonRowData | null>(null);
  const [deleting, setDeleting] = useState<PersonRowData | null>(null);

  const parentName = (personId: string | null) => {
    if (!personId) return null;
    return people.find(p => p.id === personId)?.fullName ?? null;
  };

  return (
    <section className="rounded-2xl border border-lucathi-line bg-card p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <UsersRound className="size-5 text-lucathi-navy" />
          <div>
            <h2 className="font-display text-2xl text-lucathi-navy">Família</h2>
          </div>
        </div>
        {canEditFlag ? (
          <Button size="sm" className="bg-lucathi-deep hover:bg-primary" onClick={() => setCreateOpen(true)}>
            <UserPlus className="mr-1.5 size-4" /> Adicionar membro
          </Button>
        ) : null}
      </div>

      <div className="mt-5 space-y-2">
        {loading ? (
          <p className="text-sm text-lucathi-gray">Carregando pessoas…</p>
        ) : people.length ? (
          people.map(person => (
            <PersonRow
              key={person.id}
              person={person as any}
              people={people as any}
              bySubject={bySubject ?? {}}
              reasonsBySubject={reasonsBySubject ?? {}}
              canEdit={canEditFlag}
              onEdit={setEditing}
              onDelete={setDeleting}
              onSetPrimary={markPrimary}
              markingPrimary={markingPrimary}
            />
          ))
        ) : (
          <p className="text-sm text-lucathi-gray">Nenhuma pessoa cadastrada.</p>
        )}
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Adicionar membro</DialogTitle>
            <DialogDescription>Cadastro com validação de CPF, nascimento e endereço.</DialogDescription>
          </DialogHeader>
          <PersonForm
            key="novo"
            disabled={creating}
            people={people as any}
            onSubmit={async data => {
              await addPerson(data);
              setCreateOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editing)} onOpenChange={o => !o && setEditing(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar {editing?.fullName}</DialogTitle>
            <DialogDescription>Vínculo e parentalidade não são alterados por aqui.</DialogDescription>
          </DialogHeader>
          {editing ? (
            <PersonForm
              key={editing.id}
              isEdit
              disabled={updating}
              people={people as any}
              initial={editing as any}
              onSubmit={async data => {
                await updatePerson({ ...data, personId: editing.id });
                setEditing(null);
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <DeletePersonDialog
        person={deleting}
        onClose={() => setDeleting(null)}
        onConfirm={personId => removePerson(personId)}
        removing={removing}
      />
    </section>
  );
}