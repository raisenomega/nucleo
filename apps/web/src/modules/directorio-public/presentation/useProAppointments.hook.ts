// DIR-R37c · Citas del pro: lista + recarga.
import { useCallback, useEffect, useState } from "react";
import { listMyAppointments, type ProAppointment } from "@shared/directorio/directorio-appointments";

export function useProAppointments() {
  const [rows, setRows] = useState<ProAppointment[] | null>(null);
  const reload = useCallback(() => listMyAppointments().then(setRows).catch(() => setRows([])), []);
  useEffect(() => { void reload(); }, [reload]);
  return { rows, reload };
}
