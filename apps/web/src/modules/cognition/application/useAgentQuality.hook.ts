import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { supabaseAgentReportRepository as repo } from "@cognition/infrastructure/supabase-agent-report.repository";

// Fila agregada del scorecard (vista agent_quality_summary) + el veredicto más reciente del COO-Juez.
export type QRow = {
  agent_code: string; report_kind: string; klass: string;
  landed: number; fell: number; stub: number; floored: number; avg_len: number;
  data_coverage: boolean | null;
  judge_total?: number | null; verdict?: string; gap?: string; recomendacion?: string;
};
// Fila cruda por CORRIDA (para el historial del drill-down).
export type QScore = {
  agent_code: string; run_at: string; outcome: string; mean_len: number; report_kind: string;
  data_coverage: boolean | null; judge_total: number | null; judge_json: Record<string, unknown> | null;
};

// Vista SOLO-DUEÑO: lee el baseline determinista persistido + dispara al COO-Juez (serial) sobre la última corrida.
export function useAgentQuality() {
  const [rows, setRows] = useState<QRow[]>([]);
  const [scores, setScores] = useState<QScore[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");

  const load = useCallback(async () => {
    const sum = (await supabase.from("agent_quality_summary").select("*")).data as QRow[] | null;
    const sc = (await supabase.from("agent_quality_scores").select("agent_code, run_at, outcome, mean_len, report_kind, data_coverage, judge_total, judge_json").order("run_at", { ascending: false })).data as QScore[] | null;
    const latest = new Map<string, QScore>();
    for (const r of sc ?? []) if (r.judge_json && !latest.has(r.agent_code)) latest.set(r.agent_code, r);
    setScores(sc ?? []);
    setRows((sum ?? []).map((s) => {
      const v = latest.get(s.agent_code)?.judge_json ?? {};
      return { ...s, judge_total: latest.get(s.agent_code)?.judge_total ?? null,
        verdict: v.verdict as string | undefined, gap: v.gap as string | undefined, recomendacion: v.recomendacion as string | undefined };
    }));
  }, []);

  useEffect(() => { void load(); }, [load]);

  const judgeLatest = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      const job = (await supabase.from("agent_report_jobs").select("id").order("created_at", { ascending: false }).limit(1).maybeSingle()).data as { id: string } | null;
      if (!job?.id) return;
      const items = (await supabase.from("agent_quality_scores").select("agent_code").eq("job_id", job.id)).data as { agent_code: string }[] | null;
      const codes = [...new Set((items ?? []).map((i) => i.agent_code))];
      let n = 0;
      for (const code of codes) { setProgress(`Juzgando ${code} (${++n}/${codes.length})…`); await repo.judge(code, job.id); }
      await load();
    } finally { setBusy(false); setProgress(""); }
  }, [busy, load]);

  return { rows, scores, busy, progress, judgeLatest };
}
