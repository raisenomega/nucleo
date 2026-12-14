import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { useConnectors } from "@connectors/application/useConnectors.hook";
import type { Connector } from "@connectors/domain/connector.types";

const CATS = ["accounting", "banking", "payroll"];
export type Source = Connector & { syncedAt?: string | null };

// FF-8a · Panel de Fuentes: los conectores de contabilidad/banca/nómina que alimentan al Optimizer,
// con dot honesto (conectado/needs_reauth/no conectado) + antigüedad del último sync. Reusa el catálogo
// de conectores (get_connector_catalog vía useConnectors) + connector_sync_latest. Presentación pura.
export function useForenseSources() {
  const { items, loading } = useConnectors();
  const [synced, setSynced] = useState<Record<string, string | null>>({});
  useEffect(() => {
    let on = true;
    const connected = items.filter((c) => CATS.includes(c.category) && c.connected);
    void Promise.all(
      connected.map((s) =>
        supabase.rpc("connector_sync_latest", { p_key: s.key }).then(
          ({ data }) => [s.key, (data as { finished_at?: string } | null)?.finished_at ?? null] as const,
        ),
      ),
    ).then((pairs) => {
      if (on) setSynced(Object.fromEntries(pairs));
    });
    return () => {
      on = false;
    };
  }, [items]);
  const sources: Source[] = items
    .filter((c) => CATS.includes(c.category))
    .map((s) => ({ ...s, syncedAt: synced[s.key] }));
  return { sources, loading };
}
