import { useCallback, useEffect, useState } from "react";
import { listProRequests } from "@shared/directorio/directorio.requests.repository";
import type { ProRequest } from "@shared/directorio/professional.types";

// DIR-3b · Carga el inbox de solicitudes del profesional (pro_list_requests, RPC definer scoped a auth.uid()).
// DIR-3c · expone reload() para refrescar tras enviar una propuesta.
export function useProRequests() {
  const [rows, setRows] = useState<ProRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const reload = useCallback(() => {
    setErr(null);
    return listProRequests()
      .then(setRows)
      .catch((e: unknown) => setErr(e instanceof Error ? e.message : "error"))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  return { rows, loading, err, reload };
}
