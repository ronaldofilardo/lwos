/**
 * useMoneyInput
 *
 * Hook para campos monetários pt-BR (R$ + milhar + vírgula decimal).
 *
 * Comportamento durante a digitação:
 *   - Aceita apenas dígitos; descarta qualquer outro caractere.
 *   - Formata automaticamente: "150000" → "150.000,00".
 *   - Prefixo "R$" não é armazenado no value; é exibido só via inputProps.
 *
 * Uso:
 *   const { value, inputProps } = useMoneyInput(raw, setRaw);
 *   <Input {...inputProps} />
 *
 * Para ler o número: `parseNumeroPtBR(raw)` do shared/validation.
 */
export function useMoneyInput(
  raw: string,
  onChange: (formatted: string) => void
) {
  const format = (digits: string): string => {
    if (!digits) return "";
    // Limita a 15 dígitos (teto de numeric(15,2): 13 inteiros + 2 decimais)
    const d = digits.slice(0, 15);
    const intPart = d.slice(0, -2).replace(/^0+/, "") || "0";
    const decPart = d.slice(-2).padStart(2, "0");
    const withThousands = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return `${withThousands},${decPart}`;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "");
    onChange(format(digits));
  };

  // Converte o valor já formatado de volta para dígitos para manter o cursor
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Permite teclas de controle sem interferir
    if (
      e.key === "Backspace" ||
      e.key === "Delete" ||
      e.key === "Tab" ||
      e.key === "Escape" ||
      e.key === "Enter" ||
      e.key.startsWith("Arrow") ||
      (e.ctrlKey || e.metaKey)
    )
      return;
    // Bloqueia teclas não numéricas
    if (!/^\d$/.test(e.key)) {
      e.preventDefault();
    }
  };

  return {
    value: raw,
    inputProps: {
      value: raw,
      onChange: handleChange,
      onKeyDown: handleKeyDown,
      inputMode: "numeric" as const,
      placeholder: "R$ 0,00",
    },
  };
}

/**
 * usePercentInput
 *
 * Hook para campos de alíquota/percentual pt-BR.
 * Formato: até 2 dígitos inteiros, 2 decimais, sufixo "%" automático.
 * Bloqueia valores > 100 e mais de 2 casas decimais.
 *
 * Uso:
 *   const { value, inputProps } = usePercentInput(raw, setRaw);
 *   <Input {...inputProps} />
 *
 * Para ler o número: `parsePercentual(raw)` do shared/validation.
 */
export function usePercentInput(
  raw: string,
  onChange: (formatted: string) => void,
  options?: { showPercentSign?: boolean; placeholder?: string }
) {
  const showPercent = options?.showPercentSign ?? true;
  const placeholder = options?.placeholder ?? (showPercent ? "0,00%" : "0,00");

  const format = (digits: string): string => {
    if (!digits) return "";
    // Até 5 dígitos: até 3 inteiros + 2 decimais (máximo 100,00)
    const d = digits.slice(0, 5);
    const intPart = d.slice(0, -2).replace(/^0+/, "") || "0";
    const decPart = d.slice(-2).padStart(2, "0");
    const result = `${intPart},${decPart}`;
    const numeric = parseFloat(result.replace(",", "."));
    if (numeric > 100) return raw;
    return result;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "");
    onChange(format(digits));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      e.key === "Backspace" ||
      e.key === "Delete" ||
      e.key === "Tab" ||
      e.key === "Escape" ||
      e.key === "Enter" ||
      e.key.startsWith("Arrow") ||
      (e.ctrlKey || e.metaKey)
    )
      return;
    if (!/^\d$/.test(e.key)) {
      e.preventDefault();
    }
  };

  return {
    value: raw,
    inputProps: {
      value: raw ? (showPercent ? `${raw}%` : raw) : "",
      onChange: handleChange,
      onKeyDown: handleKeyDown,
      inputMode: "numeric" as const,
      placeholder,
    },
  };
}

/**
 * formatRegistrationNumber
 *
 * Formata número de matrícula com ponto de milhar automático.
 * Ex.: "1587" → "1.587" | "12789" → "12.789" | "189123" → "189.123"
 */
export function formatRegistrationNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/**
 * formatDateBR
 *
 * Formata input de data no padrão dd/mm/aaaa durante a digitação.
 * Ex.: "01122025" → "01/12/2025"
 */
export function formatDateBR(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}
