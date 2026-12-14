import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { buildCedula480_2, type Cedula480, type IncomeStmt, type PkgDeduction } from "@forense/domain/fill-480-2";

const anchor = (year: number) => `${year}-01-01`;

async function latestReadyMonth(year: number): Promise<string | null> {
  const { data } = await supabase.rpc("get_optimizer_months");
  const rows = (Array.isArray(data) ? data : []) as { month: string; status: string }[];
  const inYear = rows.filter((m) => m.status === "ready" && m.month.startsWith(String(year))).map((m) => m.month).sort();
  return inYear.at(-1) ?? null;
}

// Trae el borrador 480.2 del año (si existe) y expone generate(): agrega el estado de resultados ANUAL
// (get_income_statement 1..12) + las deducciones del último paquete ready del año (para las citas), corre
// el llenador determinista y guarda vía forense_save_draft. Sin IA. El 480.2 se ancla a enero del año fiscal.
export function useCedula480(year: number) {
  const [draft, setDraft] = useState<Cedula480 | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const refetch = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.rpc("get_forense_draft", { p_period_month: anchor(year), p_form_code: "480.2" });
    const d = data as { state?: string; field_values?: Cedula480 } | null;
    setDraft(d?.state === "ok" ? (d.field_values ?? null) : null);
    setLoading(false);
  }, [year]);
  useEffect(() => { void refetch(); }, [refetch]);
  const generate = useCallback(async () => {
    setGenerating(true);
    try {
      const month = await latestReadyMonth(year);
      const [incRes, pkgRes] = await Promise.all([
        supabase.rpc("get_income_statement", { p_year: year, p_month_from: 1, p_month_to: 12 }),
        month ? supabase.rpc("get_optimizer_package", { p_period_month: month }) : Promise.resolve({ data: null }),
      ]);
      const income = incRes.data as IncomeStmt | null;
      const pkg = pkgRes.data as { package?: { deductions?: PkgDeduction[] } } | null;
      if (!income?.summary) return;
      const cedula = buildCedula480_2(income, pkg?.package?.deductions ?? [], year);
      await supabase.rpc("forense_save_draft", { p_period_month: anchor(year), p_form_code: "480.2", p_field_values: cedula, p_status: "ready" });
      await refetch();
    } finally { setGenerating(false); }
  }, [year, refetch]);
  return { draft, loading, generating, generate };
}
