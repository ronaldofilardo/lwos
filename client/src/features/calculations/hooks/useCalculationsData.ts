import { useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { buildCalculationsView } from "../buildCalculationsView";
import type { CalculationsView } from "../types";

export function useCalculationsData(familyId: string) {
  const query = trpc.calculations.getData.useQuery({ familyId });
  const calcPayload = query.data;

  const view = useMemo<CalculationsView | null>(
    () => (calcPayload ? buildCalculationsView(calcPayload) : null),
    [calcPayload]
  );

  return { view, isLoading: query.isLoading, isError: query.isError };
}
