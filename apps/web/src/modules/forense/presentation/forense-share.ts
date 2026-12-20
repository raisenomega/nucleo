import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type ShareLink = {
  id: string; periodMonth: string | null; expiresAt: string;
  revokedAt: string | null; createdAt: string; accessCount: number;
};
export type ShareData = { state: "none" | "locked" | "ok"; canAct: boolean; items: ShareLink[] };
type ShareRow = { id: string; period_month: string | null; expires_at: string; revoked_at: string | null; created_at: string; access_count: number };

const EMPTY: ShareData = { state: "none", canAct: false, items: [] };

// FF-12a.2 · Enlaces de auditor externo (crear/listar/revocar). El token viaja en claro UNA vez al crear
// (se arma la URL y se muestra); la lista nunca lo devuelve (solo vive su hash en BD). Patrón quote_approvals.
export function useForenseShares() {
  const [data, setData] = useState<ShareData>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [freshUrl, setFreshUrl] = useState<string | null>(null);
  const load = useCallback(async () => {
    const { data: r } = await supabase.rpc("get_forense_shares");
    const d = r as { state: string; can_act?: boolean; items?: ShareRow[] } | null;
    if (!d || d.state === "none") return setData(EMPTY);
    if (d.state === "locked") return setData({ ...EMPTY, state: "locked" });
    setData({ state: "ok", canAct: !!d.can_act, items: (d.items ?? []).map((i) => ({
      id: i.id, periodMonth: i.period_month, expiresAt: i.expires_at,
      revokedAt: i.revoked_at, createdAt: i.created_at, accessCount: i.access_count,
    })) });
  }, []);
  useEffect(() => { void load(); }, [load]);
  const create = useCallback(async (periodMonth: string | null) => {
    setBusy(true);
    const { data: r } = await supabase.rpc("forense_share_create", { p_period_month: periodMonth });
    setBusy(false);
    const token = (r as { token?: string } | null)?.token;
    if (token) setFreshUrl(`${window.location.origin}/audit-shared/${token}`);
    void load();
  }, [load]);
  const revoke = useCallback(async (id: string) => {
    setBusy(true);
    await supabase.rpc("forense_share_revoke", { p_id: id });
    setBusy(false);
    void load();
  }, [load]);
  return { data, busy, freshUrl, clearFresh: () => setFreshUrl(null), create, revoke };
}
