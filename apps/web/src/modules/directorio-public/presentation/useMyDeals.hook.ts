// DIR-4b · Lista los deals (trabajos adjudicados) donde el caller es parte (RPC list_my_deals).
import { useCallback, useEffect, useState } from "react";
import { listMyDeals } from "@shared/directorio/directorio.room.repository";
import type { DealSummary } from "@shared/directorio/professional.types";

export function useMyDeals() {
  const [rows, setRows] = useState<DealSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const reload = useCallback(() => {
    setErr(null);
    return listMyDeals()
      .then(setRows)
      .catch((e: unknown) => setErr(e instanceof Error ? e.message : "error"))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  return { rows, loading, err, reload };
}
