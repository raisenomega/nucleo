import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

// R3d · Lee el historial de sesiones de sync de un conector y descarga el respaldo crudo (snapshot original).
export type BackupSession = {
  id: string; status: string; counts: Record<string, number>;
  error?: string | null; started_at: string; finished_at?: string | null;
};

export function useConnectorBackup(key: string) {
  const [sessions, setSessions] = useState<BackupSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const load = useCallback(() => {
    setLoading(true);
    void supabase.rpc("connector_backup_sessions", { p_key: key }).then(({ data }) => {
      setSessions((data as BackupSession[] | null) ?? []);
      setLoading(false);
    });
  }, [key]);
  useEffect(() => { load(); }, [load]);
  const exportBackup = useCallback(async () => {
    setExporting(true);
    const { data, error } = await supabase.rpc("connector_backup_export", { p_key: key });
    if (!error && data) {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `backup-${key}-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
    setExporting(false);
  }, [key]);
  return { sessions, loading, exporting, exportBackup, reload: load };
}
