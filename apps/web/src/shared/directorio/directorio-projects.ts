import { supabase } from "@shared/lib/supabase";

// DIR-R21 · Proyectos destacados del pro (nombre/año/estrellas). CRUD propio (auth.uid()) + lista pública por slug.
export interface ProProject { readonly id: string; readonly name: string; readonly year: number | null; readonly rating: number; }

const map = (r: Record<string, unknown>): ProProject => ({
  id: String(r.id ?? ""), name: String(r.name ?? ""),
  year: typeof r.year === "number" ? r.year : r.year != null ? Number(r.year) : null,
  rating: typeof r.rating === "number" ? r.rating : Number(r.rating) || 0,
});

export async function listPublicProjects(slug: string): Promise<ProProject[]> {
  const { data } = await supabase.rpc("_public_list_professional_projects", { _slug: slug });
  return Array.isArray(data) ? (data as Record<string, unknown>[]).map(map) : [];
}

export async function listMyProjects(): Promise<ProProject[]> {
  const { data } = await supabase.rpc("pro_list_my_projects");
  return Array.isArray(data) ? (data as Record<string, unknown>[]).map(map) : [];
}

export async function addMyProject(name: string, year: number | null, rating: number): Promise<string | null> {
  const { error } = await supabase.rpc("pro_add_project", { _name: name, _year: year, _rating: rating });
  return error ? error.message : null;
}

export async function deleteMyProject(id: string): Promise<string | null> {
  const { error } = await supabase.rpc("pro_delete_project", { _id: id });
  return error ? error.message : null;
}
