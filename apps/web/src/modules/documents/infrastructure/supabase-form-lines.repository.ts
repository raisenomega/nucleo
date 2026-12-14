import { supabase } from "@shared/lib/supabase";
import type { FormLine, FormLinesRepo } from "@documents/domain/official-form-line.types";

type Row = {
  id: string; form_code: string; revision: string; fiscal_year: number; parte: string; block: string | null;
  line_no: string; label: string; requires_aup: boolean; requires_informativa: boolean; kind: string | null; sort: number;
};
const map = (r: Row): FormLine => ({
  id: r.id, formCode: r.form_code, revision: r.revision, fiscalYear: r.fiscal_year, parte: r.parte, block: r.block,
  lineNo: r.line_no, label: r.label, requiresAup: r.requires_aup, requiresInformativa: r.requires_informativa, kind: r.kind, sort: r.sort,
});

// Lectura directa (RLS: global tenant_id NULL + propio). Escrituras vía RPC admin (guard is_superadmin).
export const supabaseFormLinesRepository: FormLinesRepo = {
  async listByForm(formCode) {
    const { data } = await supabase.from("official_form_lines").select("*")
      .eq("form_code", formCode).is("tenant_id", null).order("fiscal_year", { ascending: false }).order("sort");
    return ((data as Row[] | null) ?? []).map(map);
  },
  async upsert(l) {
    await supabase.rpc("admin_upsert_form_line", {
      p_id: l.id ?? null, p_form_code: l.formCode, p_revision: l.revision, p_fiscal_year: l.fiscalYear,
      p_parte: l.parte, p_line_no: l.lineNo, p_label: l.label, p_block: l.block ?? null,
      p_requires_aup: l.requiresAup, p_requires_informativa: l.requiresInformativa, p_kind: l.kind ?? null, p_sort: l.sort,
    });
  },
  async remove(id) { await supabase.rpc("admin_delete_form_line", { p_id: id }); },
  async bulkUpsert(formCode, revision, fiscalYear, lines) {
    const { data } = await supabase.rpc("admin_bulk_upsert_form_lines", {
      p_form_code: formCode, p_revision: revision, p_fiscal_year: fiscalYear, p_lines: lines,
    });
    return (data as number | null) ?? 0;
  },
};
