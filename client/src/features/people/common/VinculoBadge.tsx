import { Vinculo } from "@/features/families/types";
import { vinculoLabels } from "@/features/families/types";

interface VinculoBadgeProps {
  vinculo: Vinculo | null;
}

export function VinculoBadge({ vinculo }: VinculoBadgeProps) {
  if (!vinculo) return null;
  return (
    <span className="inline-flex items-center rounded-full bg-lucathi-navy/10 px-2.5 py-1 text-xs font-semibold text-lucathi-navy">
      {vinculoLabels[vinculo]}
    </span>
  );
}