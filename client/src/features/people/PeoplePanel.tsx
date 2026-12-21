import { useState } from "react";
import { UsersRound, UserPlus } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { canEdit } from "@shared/domain/permissions";
import { useProjectAlerts } from "@/features/alerts/useProjectAlerts";
import { DeletePersonDialog } from "./common/DeletePersonDialog";
import { PersonForm } from "./common/PersonForm";
import { PersonRow, type PersonRow as PersonRowModel } from "./common/PersonRow";
import { usePeople } from "./hooks/usePeople";

export function PeoplePanel({ familyId }: { familyId: string }) {
  const { user } = useAuth();
  const {
    people, loading, addPerson, creating, updatePerson, updating,
    removePerson, removing, markPrimary, markingPrimary,
  } = usePeople(familyId);
  const { bySubject, reasonsBySubject } = useProjectAlerts(familyId);
  const canEditFlag = canEdit(user?.role);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<PersonRowModel | null>(null);
  const [deleting, setDeleting] = useState<PersonRowModel | null>(null);

  const typedPeople = people as PersonRowModel[];

  return (
    <section className="rounded-2xl border border-lucathi-line bg-card p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <UsersRound className="size-5 text-lucathi-navy" />
          <h2 className="font-display text-2xl text-lucathi-navy">Família</h2>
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
        ) : typedPeople.length ? (
          typedPeople.map(person => (
            <PersonRow
              key={person.id} person={person} people={typedPeople}
              bySubject={bySubject ?? {}} reasonsBySubject={reasonsBySubject ?? {}}
              canEdit={canEditFlag} onEdit={setEditing} onDelete={setDeleting}
              onSetPrimary={markPrimary} markingPrimary={markingPrimary}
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
            key="novo" disabled={creating} people={typedPeople}
            onSubmit={async payload => { await addPerson(payload); setCreateOpen(false); }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editing)} onOpenChange={open => !open && setEditing(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar {editing?.fullName}</DialogTitle>
            <DialogDescription>Vínculo e parentalidade não são alterados por aqui.</DialogDescription>
          </DialogHeader>
          {editing ? (
            <PersonForm
              key={editing.id} isEdit disabled={updating} people={typedPeople}
              initial={Object.fromEntries(Object.entries(editing).map(([key, val]) => [key, val ?? undefined]))}
              onSubmit={async payload => { await updatePerson({ ...payload, personId: editing.id }); setEditing(null); }}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <DeletePersonDialog person={deleting} onClose={() => setDeleting(null)} onConfirm={personId => removePerson(personId)} removing={removing} />
    </section>
  );
}
