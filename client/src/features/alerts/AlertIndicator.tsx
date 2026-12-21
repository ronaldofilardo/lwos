import { CircleAlert, TriangleAlert } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function AlertIndicator({
  level,
  title,
  reasons,
}: {
  level?: string | null;
  title?: string;
  reasons?: string[];
}) {
  if (level === "VERMELHO") {
    return (
      <Tooltip delayDuration={100}>
        <TooltipTrigger asChild tabIndex={0} aria-label="Alerta vermelho">
          <span className="inline-flex items-center">
            <CircleAlert className="size-4 text-status-danger-text" aria-hidden="true" />
          </span>
        </TooltipTrigger>
        <TooltipContent>
          {reasons && reasons.length
            ? reasons.map((reason, index) => <div key={index}>{reason}</div>)
            : title ?? "Certidão positiva ou somente física"}
        </TooltipContent>
      </Tooltip>
    );
  }
  if (level === "AMARELO") {
    return (
      <Tooltip delayDuration={100}>
        <TooltipTrigger asChild tabIndex={0} aria-label="Alerta amarelo">
          <span className="inline-flex items-center">
            <TriangleAlert className="size-4 text-status-warning-text" aria-hidden="true" />
          </span>
        </TooltipTrigger>
        <TooltipContent>
          {reasons && reasons.length
            ? reasons.map((reason, index) => <div key={index}>{reason}</div>)
            : title ?? "Certidão pendente ou vencida"}
        </TooltipContent>
      </Tooltip>
    );
  }
  return null;
}