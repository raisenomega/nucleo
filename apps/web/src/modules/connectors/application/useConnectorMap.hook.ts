import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

// R3e · Reparte el respaldo a los departamentos de núcleo (Customer→CRM, Item→Inventario, Invoice→CxC) + resumen.
export function useConnectorMap(key: string) {
  const [summary, setSummary] = useState<Record<string, number>>({});
  const [mapping, setMapping] = useState(false);
  const [msg, setMsg] = useState("");
  const load = useCallback(() => {
    void supabase.rpc("connector_map_summary", { p_key: key }).then(({ data }) => setSummary((data as Record<string, number> | null) ?? {}));
  }, [key]);
  useEffect(() => { load(); }, [load]);
  const run = useCallback(async () => {
    setMapping(true); setMsg("");
    const { data, error } = await supabase.rpc("connector_map_run", { p_key: key });
    setMapping(false);
    if (error) { setMsg(error.message); return; }
    const d = data as { customers?: number; items?: number; invoices?: number } | null;
    setMsg(`+${d?.customers ?? 0} · +${d?.items ?? 0} · +${d?.invoices ?? 0}`);
    load();
  }, [key, load]);
  return { summary, mapping, msg, run };
}
