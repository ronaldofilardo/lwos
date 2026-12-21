import { useState, type FormEvent } from "react";
import { formatarNumeroPtBR, parseNumeroPtBR } from "@shared/validation/dinheiro";
import type { UfBracketFormData } from "../types";

interface Props {
  initialData?: UfBracketFormData | null;
  onSave: (payload: UfBracketFormData) => void;
  onClose: () => void;
}

export function useUfBracketForm({ initialData, onSave, onClose }: Props) {
  const [limitValue, setLimitValue] = useState(
    initialData ? formatarNumeroPtBR(initialData.limitValue) : "1.000.000,00"
  );
  const [rate, setRate] = useState(
    initialData ? String(initialData.rate).replace(".", ",") : "4"
  );

  const submitBracket = (event: FormEvent) => {
    event.preventDefault();
    const parsedLimit = parseNumeroPtBR(limitValue) ?? 0;
    const parsedRate = parseNumeroPtBR(rate) ?? 0;
    onSave({
      bracketOrder: initialData?.bracketOrder ?? 1,
      limitValue: Math.max(0, parsedLimit),
      rate: Math.max(0, parsedRate),
      accumulatedTax: 0,
      deductionValue: 0,
    });
    onClose();
  };

  return {
    limitValue,
    setLimitValue,
    rate,
    setRate,
    handleSubmit: submitBracket,
  };
}
