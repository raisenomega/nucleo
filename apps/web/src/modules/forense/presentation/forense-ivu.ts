import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { buildCedulaIVU, type CedulaIVU, type IvuObligation } from "@forense/domain/fill-sc2915";
import type { IncomeStmt, OfficialLine } from "@forense/domain/fill-480-2";
import type { BizProfile } from "@forense/domain/form-480-2-header";

type Obl = { type?: string; amount?: number; citation?: string | null; method?: string | null; due_date?: string | null };
const pickIvu = (obls: Obl[]): IvuObligation | null => {
  const o = obls.find((x) => (x.type ?? "").toUpperCase().includes("IVU"));
  return o ? { amount: o.amount ?? 0, citation: o.citation ?? null, method: o.method ?? null, due_date: o.due_date ?? null } : null;
};

// Trae el borrador del SC 2915 del mes (si existe) y expone generate(): agrega el estado de resultados del MES
// (get_income_statement year, mes, mes) + la obligación IVU del paquete de ese mes (obligations[]) + la estructura
// oficial, corre el llenador determinista y guarda vía forense_save_draft. Sin IA. El IVU se ancla al mes real.
export function useCedulaIVU(periodMonth: string) {
  const [draft, setDraft] = useState<CedulaIVU | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const refetch = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.rpc("get_forense_draft", { p_period_month: periodMonth, p_form_code: "SC 2915" });
    const d = data as { state?: string; field_values?: CedulaIVU } | null;
    const fv = d?.state === "ok" ? (d.field_values ?? null) : null;
    setDraft(fv?.header ? fv : null);
    setLoading(false);
  }, [periodMonth]);
  useEffect(() => { void refetch(); }, [refetch]);
  const generate = useCallback(async () => {
    setGenerating(true);
    try {
      const year = Number(periodMonth.slice(0, 4)), mo = Number(periodMonth.slice(5, 7));
      const [incRes, pkgRes, linesRes, profRes] = await Promise.all([
        supabase.rpc("get_income_statement", { p_year: year, p_month_from: mo, p_month_to: mo }),
        supabase.rpc("get_optimizer_package", { p_period_month: periodMonth }),
        supabase.rpc("get_official_form_lines", { p_form_code: "SC 2915", p_fiscal_year: year }),
        supabase.rpc("get_business_profile"),
      ]);
      const income = incRes.data as IncomeStmt | null;
      const pkg = pkgRes.data as { package?: { obligations?: Obl[] } } | null;
      const fm = linesRes.data as { lines?: OfficialLine[]; revision?: string } | null;
      const profile = (profRes.data as BizProfile | null) ?? {};
      if (!income?.summary) return;
      const cedula = buildCedulaIVU(income, pickIvu(pkg?.package?.obligations ?? []), fm?.lines ?? [], periodMonth, fm?.revision ?? "", profile);
      await supabase.rpc("forense_save_draft", { p_period_month: periodMonth, p_form_code: "SC 2915", p_field_values: cedula, p_status: "ready" });
      await refetch();
    } finally { setGenerating(false); }
  }, [periodMonth, refetch]);
  return { draft, loading, generating, generate };
}
