import { supabase } from "@shared/lib/supabase";
import type { CategoryProposal } from "@shared/directorio/professional.types";

// DIR-R23b · Categoría propia del pro: propone (queda PENDIENTE de moderación del superadmin) y lista las suyas.
const map = (r: Record<string, unknown>): CategoryProposal => ({
  id: String(r.id ?? ""), label: String(r.label ?? ""), status: String(r.status ?? ""),
});

export async function listMyCategoryProposals(): Promise<CategoryProposal[]> {
  const { data } = await supabase.rpc("pro_list_my_category_proposals");
  return Array.isArray(data) ? (data as Record<string, unknown>[]).map(map) : [];
}

export async function proposeCategory(label: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("propose_category", { _label: label });
  if (error) return error.message;
  return data === "ok" ? null : typeof data === "string" ? data : "error";
}
