// DIR-4f·R1 · Lista las cotizaciones del pro (RPC pro_list_quotes, scoped a professional_id = auth.uid()).
import { useCallback, useEffect, useState } from "react";
import { listProQuotes } from "@shared/directorio/directorio.pro-billing.repository";
import type { ProQuote } from "@shared/directorio/pro-billing.types";

export function useProQuotes() {
  const [rows, setRows] = useState<ProQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const reload = useCallback(() => {
    setErr(null);
    return listProQuotes()
      .then(setRows)
      .catch((e: unknown) => setErr(e instanceof Error ? e.message : "error"))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  return { rows, loading, err, reload };
}
