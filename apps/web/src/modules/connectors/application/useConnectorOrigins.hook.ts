import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

// LEY de procedencia: dado un departamento (tabla destino), devuelve { id_registro → conector } leyendo
// connector_record_map (RLS por tenant). Reusable por TODOS los conectores (QuickBooks/Zoho/Odoo/Xero) y
// todas las listas de departamento. Así cualquier dato importado muestra de qué conector vino.
export function useConnectorOrigins(targetTable: string): Record<string, string> {
  const [map, setMap] = useState<Record<string, string>>({});
  useEffect(() => {
    let on = true;
    void supabase.from("connector_record_map").select("target_id, connector_key").eq("target_table", targetTable).then(({ data }) => {
      if (!on) return;
      const m: Record<string, string> = {};
      for (const r of (data as { target_id: string; connector_key: string }[] | null) ?? []) m[r.target_id] = r.connector_key;
      setMap(m);
    });
    return () => { on = false; };
  }, [targetTable]);
  return map;
}
