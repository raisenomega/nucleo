// DIR-6b · Carga las oportunidades abiertas de la categoría del pro + reload (tras postular, la que postuló sale).
import { useCallback, useEffect, useState } from "react";
import { listProOpportunities } from "@shared/directorio/directorio.pro-opportunities.repository";
import type { ProRequest } from "@shared/directorio/professional.types";

export function useProOpportunities() {
  const [rows, setRows] = useState<ProRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const reload = useCallback(() => {
    setErr(null);
    return listProOpportunities()
      .then(setRows)
      .catch((e: unknown) => setErr(e instanceof Error ? e.message : "error"))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  return { rows, loading, err, reload };
}
