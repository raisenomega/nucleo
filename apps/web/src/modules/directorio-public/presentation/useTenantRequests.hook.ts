// DIR-4a · Carga las solicitudes propias del tenant (RPC tenant_list_requests).
import { useCallback, useEffect, useState } from "react";
import { listTenantRequests } from "@shared/directorio/directorio.deals.repository";
import type { TenantRequest } from "@shared/directorio/professional.types";

export function useTenantRequests() {
  const [rows, setRows] = useState<TenantRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const reload = useCallback(() => {
    setErr(null);
    return listTenantRequests()
      .then(setRows)
      .catch((e: unknown) => setErr(e instanceof Error ? e.message : "error"))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  return { rows, loading, err, reload };
}
