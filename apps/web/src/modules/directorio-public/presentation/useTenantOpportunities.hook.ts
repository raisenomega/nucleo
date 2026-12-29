// DIR-6a · Carga las oportunidades del tenant (tenant_list_opportunities) + reload tras publicar.
import { useCallback, useEffect, useState } from "react";
import { listTenantOpportunities } from "@shared/directorio/directorio.opportunities.repository";
import type { TenantRequest } from "@shared/directorio/professional.types";

export function useTenantOpportunities() {
  const [rows, setRows] = useState<TenantRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const reload = useCallback(() => {
    setErr(null);
    return listTenantOpportunities()
      .then(setRows)
      .catch((e: unknown) => setErr(e instanceof Error ? e.message : "error"))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  return { rows, loading, err, reload };
}
