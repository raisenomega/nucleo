import { useEffect, useState } from "react";
import { getProClientName } from "@shared/directorio/directorio.requests.repository";

// DIR-R16 · Resuelve el nombre del negocio (tenant) de una solicitud dirigida al pro. null mientras carga / no aplica.
export function useProClientName(requestId: string) {
  const [name, setName] = useState<string | null>(null);
  useEffect(() => { void getProClientName(requestId).then(setName); }, [requestId]);
  return name;
}
