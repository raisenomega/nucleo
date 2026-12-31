// DIR-4f·R3 · Lista las facturas del pro (RPC pro_list_invoices, scoped a professional_id = auth.uid()).
import { useCallback, useEffect, useState } from "react";
import { listProInvoices } from "@shared/directorio/directorio.pro-billing.repository";
import type { ProInvoice } from "@shared/directorio/pro-billing.types";

export function useProInvoices() {
  const [rows, setRows] = useState<ProInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const reload = useCallback(() => {
    setErr(null);
    return listProInvoices()
      .then(setRows)
      .catch((e: unknown) => setErr(e instanceof Error ? e.message : "error"))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  return { rows, loading, err, reload };
}
