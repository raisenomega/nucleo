import { supabase } from "@shared/lib/supabase";

// DIR-R22 · Certificaciones/licencias del pro (nombre/emisor/verificado). CRUD propio (auth.uid) + lista pública
// por slug. `verified` lo fija la moderación (no el pro): el alta nace sin verificar.
export interface ProCertification { readonly id: string; readonly name: string; readonly issuer: string; readonly verified: boolean; }

const map = (r: Record<string, unknown>): ProCertification => ({
  id: String(r.id ?? ""), name: String(r.name ?? ""), issuer: String(r.issuer ?? ""), verified: r.verified === true,
});

export async function listPublicCertifications(slug: string): Promise<ProCertification[]> {
  const { data } = await supabase.rpc("_public_list_professional_certifications", { _slug: slug });
  return Array.isArray(data) ? (data as Record<string, unknown>[]).map(map) : [];
}

export async function listMyCertifications(): Promise<ProCertification[]> {
  const { data } = await supabase.rpc("pro_list_my_certifications");
  return Array.isArray(data) ? (data as Record<string, unknown>[]).map(map) : [];
}

export async function addMyCertification(name: string, issuer: string): Promise<string | null> {
  const { error } = await supabase.rpc("pro_add_certification", { _name: name, _issuer: issuer });
  return error ? error.message : null;
}

export async function deleteMyCertification(id: string): Promise<string | null> {
  const { error } = await supabase.rpc("pro_delete_certification", { _id: id });
  return error ? error.message : null;
}
