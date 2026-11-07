interface UploadProgressProps {
  isPending: boolean;
}

export function UploadProgress({ isPending }: UploadProgressProps) {
  if (!isPending) return null;
  return <p className="mt-3 text-xs text-lucathi-gray">Enviando arquivo…</p>;
}