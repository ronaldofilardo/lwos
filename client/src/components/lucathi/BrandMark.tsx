type BrandMarkProps = { compact?: boolean; variant?: "primary" | "negative" };

const BASE_CLASSES = "w-auto object-contain object-left pl-[1.2em]";

/**
 * Logotipo institucional.
 *
 * - `variant="negative"`: sempre a variante branca (fundo escuro explícito).
 * - `variant="primary"`: renderiza as duas variantes e o CSS do index.css
 *   escolhe a visível conforme o tema (`.dark`). A troca vive no token CSS —
 *   componente não referencia tema (design system: ver check-design-tokens).
 */
export function BrandMark({ compact = false, variant = "primary" }: BrandMarkProps) {
  const height = compact ? "h-7" : "h-9";
  const classes = `${BASE_CLASSES} ${height}`;

  if (variant === "negative") {
    return <img src="/lucathi-logo-white.png" alt="Lucathi Consult" className={classes} />;
  }

  return (
    <span role="img" aria-label="Lucathi Consult" className="inline-flex">
      <img
        src="/lucathi-logo.png"
        alt=""
        aria-hidden="true"
        data-brand-theme="day"
        className={classes}
      />
      <img
        src="/lucathi-logo-white.png"
        alt=""
        aria-hidden="true"
        data-brand-theme="night"
        className={classes}
      />
    </span>
  );
}
