import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import type { AgentReportRepo } from "@cognition/domain/agent-report.types";

// Fila agregada del scorecard por (negocio, agente) + veredicto más reciente del COO-Juez.
export type QRow = {
  tenant_id: string; tenant_name: string;
  agent_code: string; report_kind: string; klass: string;
  landed: number; fell: number; stub: number; floored: number; avg_len: number;
  data_coverage: boolean | null; judge_total?: number | null;
  verdict?: string; gap?: string; recomendacion?: string;
};
// Fila cruda por CORRIDA (historial del drill-down, con su negocio de origen).
export type QScore = {
  tenant_id: string; agent_code: string; run_at: string; outcome: string; mean_len: number;
  report_kind: string; data_coverage: boolean | null; judge_total: number | null; judge_json: Record<string, unknown> | null;
};

// Vista SOLO-DUEÑO a nivel de PLATAFORMA: el performance de cada agente en TODOS los tenants (el superadmin
// ve todos; un ceo, solo el suyo). Dispara al COO-Juez sobre la última corrida de CADA tenant.
export function useAgentQuality(repo: AgentReportRepo) {
  const [rows, setRows] = useState<QRow[]>([]);
  const [scores, setScores] = useState<QScore[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");

  const load = useCallback(async () => {
    const sum = (await supabase.rpc("get_agent_quality_platform")).data as QRow[] | null;
    const sc = (await supabase.from("agent_quality_scores").select("tenant_id, agent_code, run_at, outcome, mean_len, report_kind, data_coverage, judge_total, judge_json").order("run_at", { ascending: false })).data as QScore[] | null;
    const latest = new Map<string, QScore>();
    for (const r of sc ?? []) { const k = `${r.tenant_id}:${r.agent_code}`; if (r.judge_json && !latest.has(k)) latest.set(k, r); }
    setScores(sc ?? []);
    setRows((sum ?? []).map((s) => {
      const v = latest.get(`${s.tenant_id}:${s.agent_code}`)?.judge_json ?? {};
      return { ...s, verdict: v.verdict as string | undefined, gap: v.gap as string | undefined, recomendacion: v.recomendacion as string | undefined };
    }));
  }, []);

  useEffect(() => { void load(); }, [load]);

  const judgeLatest = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      const sc = ((await supabase.from("agent_quality_scores").select("tenant_id, job_id, agent_code, run_at").not("job_id", "is", null).order("run_at", { ascending: false })).data ?? []) as { tenant_id: string; job_id: string; agent_code: string }[];
      if (!sc.length) { setProgress("Sin corridas medidas aún."); await new Promise((r) => setTimeout(r, 1800)); return; }
      const latestJob = new Map<string, string>();                     // tenant_id -> su job más reciente
      for (const r of sc) if (!latestJob.has(r.tenant_id)) latestJob.set(r.tenant_id, r.job_id);
      const jobs = new Set(latestJob.values());
      const pairs = new Map<string, { jid: string; code: string }>();  // dedupe job:agente de los jobs recientes
      for (const r of sc) if (jobs.has(r.job_id)) pairs.set(`${r.job_id}:${r.agent_code}`, { jid: r.job_id, code: r.agent_code });
      const list = [...pairs.values()];
      let n = 0;
      for (const t of list) { setProgress(`Juzgando ${t.code} (${++n}/${list.length})…`); await repo.judge(t.code, t.jid); }
      await load();
    } finally { setBusy(false); setProgress(""); }
  }, [busy, load, repo]);

  return { rows, scores, busy, progress, judgeLatest };
}
