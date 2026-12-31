// DIR-R37a · Bloqueos del pro (periodos no disponibles): lista + recarga.
import { useCallback, useEffect, useState } from "react";
import { listBlocks, type ProBlock } from "@shared/directorio/directorio-agenda";

export function useProBlocks() {
  const [rows, setRows] = useState<ProBlock[] | null>(null);
  const reload = useCallback(() => listBlocks().then(setRows).catch(() => setRows([])), []);
  useEffect(() => { void reload(); }, [reload]);
  return { rows, reload };
}
