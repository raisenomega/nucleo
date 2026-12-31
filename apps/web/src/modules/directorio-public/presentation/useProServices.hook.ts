// DIR-R37b · Servicios reservables del pro: lista + recarga.
import { useCallback, useEffect, useState } from "react";
import { listMyServices, type ProService } from "@shared/directorio/directorio-services";

export function useProServices() {
  const [rows, setRows] = useState<ProService[] | null>(null);
  const reload = useCallback(() => listMyServices().then(setRows).catch(() => setRows([])), []);
  useEffect(() => { void reload(); }, [reload]);
  return { rows, reload };
}
