import { toast } from "sonner";

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason: string;
  setReason: (reason: string) => void;
  onSubmit: () => void;
}

export function ReviewModal({ isOpen, onClose, reason, setReason, onSubmit }: ReviewModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-bold text-lucathi-navy mb-4">Solicitar novo documento</h3>
        <p className="text-lucathi-gray mb-4">Informe o motivo da nova solicitação</p>
        <textarea
          value={reason}
          onChange={e => setReason(e.target.value)}
          placeholder="Motivo da solicitação"
          className="w-full p-3 border border-lucathi-line rounded-md mb-4 h-20"
        />
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2 border border-lucathi-line rounded-md text-lucathi-gray hover:bg-lucathi-mist"
          >
            Cancelar
          </button>
          <button
            onClick={() => { onClose(); onSubmit(); }}
            className="flex-1 py-2 bg-primary text-primary-foreground rounded-md hover:bg-lucathi-deep"
          >
            Enviar solicitação
          </button>
        </div>
      </div>
    </div>
  );
}