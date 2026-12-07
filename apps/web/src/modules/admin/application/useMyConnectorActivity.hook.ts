import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type ConnectorActivity = {
  key: string; name: string; icon: string | null;
  status: string | null; records: number; last_sync: string | null;
};

// Actividad real de conectores del tenant (RPC get_my_connector_activity, tenant-facing). Array vacío =>
// sin conectores activos o RPC sin aplicar → la tarjeta degrada con estado vacío. Read-only, una llamada.
export function useMyConnectorActivity() {
  const [data, setData] = useState<ConnectorActivity[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let on = true;
    void supabase.rpc("get_my_connector_activity").then(({ data: d, error }) => {
      if (!on) return;
      setData(!error && Array.isArray(d) ? (d as ConnectorActivity[]) : []);
      setLoading(false);
    });
    return () => { on = false; };
  }, []);
  return { data, loading };
}
