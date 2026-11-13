import { supabase } from "@shared/lib/supabase";
import type { OfficialForm, OfficialFormsRepo } from "@documents/domain/official-form.types";

type Row = {
  id: string; jurisdiction: string; category: string; code: string | null; name: string;
  authority: string | null; frequency: string | null; source_url: string | null;
  description: string | null; fillable: boolean; active: boolean;
};

const map = (r: Row): OfficialForm => ({
  id: r.id, jurisdiction: r.jurisdiction, category: r.category, code: r.code, name: r.name,
  authority: r.authority, frequency: r.frequency, sourceUrl: r.source_url,
  description: r.description, fillable: r.fillable, active: r.active,
});

// Lectura directa (RLS: global + propio del tenant). Escrituras vía RPC admin (guard is_superadmin).
export const supabaseOfficialFormsRepository: OfficialFormsRepo = {
  async list() {
    const { data } = await supabase.from("official_forms").select("*")
      .eq("active", true).order("jurisdiction").order("category").order("name");
    return ((data as Row[] | null) ?? []).map(map);
  },
  async upsert(f) {
    await supabase.rpc("admin_upsert_official_form", {
      p_id: f.id ?? null, p_jurisdiction: f.jurisdiction, p_category: f.category, p_name: f.name,
      p_code: f.code ?? null, p_authority: f.authority ?? null, p_frequency: f.frequency ?? null,
      p_source_url: f.sourceUrl ?? null, p_description: f.description ?? null,
      p_fillable: f.fillable, p_active: f.active,
    });
  },
  async remove(id) { await supabase.rpc("admin_delete_official_form", { p_id: id }); },
};
