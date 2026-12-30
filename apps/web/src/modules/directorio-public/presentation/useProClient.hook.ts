import { useEffect, useState } from "react";
import { getProClient, type ProClient } from "@shared/directorio/directorio.requests.repository";

// DIR-R24 · Resuelve nombre + logo del negocio (tenant) de una solicitud dirigida al pro. null mientras carga / no aplica.
export function useProClient(requestId: string): ProClient | null {
  const [client, setClient] = useState<ProClient | null>(null);
  useEffect(() => { void getProClient(requestId).then(setClient); }, [requestId]);
  return client;
}
