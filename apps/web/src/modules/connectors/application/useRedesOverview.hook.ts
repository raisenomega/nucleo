import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

type Latest = { status?: string; counts?: Record<string, number> } | null;

// Resumen de Redes: lee la última sync de Google (tenant-safe vía connector_sync_latest) para los conteos por superficie.
export function useRedesOverview() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    void supabase.rpc("connector_sync_latest", { p_key: "google_workspace" }).then(({ data }) => {
      if (!alive) return;
      const d = data as Latest;
      setConnected(!!d);
      setCounts(d?.counts ?? {});
      setLoading(false);
    });
    return () => { alive = false; };
  }, []);
  return { counts, connected, loading };
}
