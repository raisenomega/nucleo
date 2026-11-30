import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import type { Connector } from "@connectors/domain/connector.types";

// Lee el catálogo de conectores + el estado (entitlement) del tenant, en un solo read (RPC definer).
export function useConnectors() {
  const [items, setItems] = useState<Connector[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    void supabase.rpc("get_connector_catalog").then(({ data }) => {
      if (!alive) return;
      setItems((data as Connector[] | null) ?? []);
      setLoading(false);
    });
    return () => { alive = false; };
  }, []);
  return { items, loading };
}
