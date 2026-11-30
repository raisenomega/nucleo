import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import type { Connector } from "@connectors/domain/connector.types";

// Lee el catálogo de conectores + estado del tenant (entitlement + OAuth real) en un read (RPC definer).
export function useConnectors() {
  const [items, setItems] = useState<Connector[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    void supabase.rpc("get_connector_catalog").then(({ data, error }) => {
      if (!alive) return;
      if (error) setError(error.message);
      setItems((data as Connector[] | null) ?? []);
      setLoading(false);
    });
    return () => { alive = false; };
  }, []);
  return { items, loading, error };
}
