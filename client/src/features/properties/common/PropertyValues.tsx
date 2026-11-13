import { buildPropertyValueLines } from "../propertyCardView";
import type { Property } from "../PropertyRow";

interface PropertyValuesProps {
  property: Property;
}

export function PropertyValues({ property }: PropertyValuesProps) {
  const valueLines = buildPropertyValueLines(property);

  if (!valueLines.length) return null;

  return (
    <div className="mt-1 space-y-0.5 text-xs text-lucathi-gray">
      {valueLines.map(line => (
        <p key={line.key}>
          {line.label}: {line.value}
        </p>
      ))}
    </div>
  );
}