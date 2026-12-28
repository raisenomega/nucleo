import { useEffect, useState } from "react";
import { listProRequests } from "@shared/directorio/directorio.requests.repository";
import type { ProRequest } from "@shared/directorio/professional.types";

// DIR-3b · Carga el inbox de solicitudes del profesional (pro_list_requests, RPC definer scoped a auth.uid()).
export function useProRequests() {
  const [rows, setRows] = useState<ProRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    listProRequests()
      .then((r) => { if (alive) setRows(r); })
      .catch((e: unknown) => { if (alive) setErr(e instanceof Error ? e.message : "error"); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);
  return { rows, loading, err };
}
