import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import type { QbRecord } from "@connectors/domain/backup-ui";

// R3d · Navegador del respaldo: carga el historial de sesiones + el snapshot crudo vigente y agrupa por entidad
// (= departamento). Reusa los RPCs read-only de la migr 154 (sin tablas nuevas). RLS + current_tenant() aíslan.
export type BackupSession = {
  id: string; status: string; counts: Record<string, number>;
  error?: string | null; started_at: string; finished_at?: string | null;
};
export type BackupBrowser = {
  sessions: BackupSession[]; byEntity: Record<string, QbRecord[]>;
  total: number; loading: boolean; error: string; download: () => void;
};

export function useBackupBrowser(key: string): BackupBrowser {
  const [sessions, setSessions] = useState<BackupSession[]>([]);
  const [records, setRecords] = useState<QbRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let on = true; setLoading(true); setError("");
    void Promise.all([
      supabase.rpc("connector_backup_sessions", { p_key: key }),
      supabase.rpc("connector_backup_export", { p_key: key }),
    ]).then(([s, r]) => {
      if (!on) return;
      if (s.error || r.error) { setError((s.error ?? r.error)?.message ?? "error"); setLoading(false); return; }
      setSessions((s.data as BackupSession[] | null) ?? []);
      setRecords((r.data as QbRecord[] | null) ?? []);
      setLoading(false);
    });
    return () => { on = false; };
  }, [key]);
  const byEntity = useMemo(() => {
    const m: Record<string, QbRecord[]> = {};
    for (const rec of records) (m[rec.entity_type] ??= []).push(rec);
    return m;
  }, [records]);
  const download = useCallback(() => {
    const blob = new Blob([JSON.stringify(records, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = `backup-${key}-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    URL.revokeObjectURL(url);
  }, [records, key]);
  return { sessions, byEntity, total: records.length, loading, error, download };
}
