import { supabase } from "@shared/lib/supabase";

const MAX = 50 * 1024 * 1024; // 50 MB (tope del bucket directorio-portfolio)
const BUCKET = "directorio-portfolio";

// DIR-R36 · Portafolio de media del pro: sube a {auth.uid()}/{uuid}.ext (policy portfolio_pro_write; AV-GLOBAL
// escanea) + CRUD propio (RPC definer auth.uid()) + lista pública por slug.
export interface PortfolioItem {
  readonly id: string; readonly mediaUrl: string; readonly mediaType: "photo" | "video";
  readonly title: string; readonly takenOn: string; readonly description: string;
}
type Row = Record<string, unknown>;
const map = (r: Row): PortfolioItem => ({
  id: String(r.id ?? ""), mediaUrl: String(r.media_url ?? ""),
  mediaType: r.media_type === "video" ? "video" : "photo",
  title: String(r.title ?? ""), takenOn: String(r.taken_on ?? ""), description: String(r.description ?? ""),
});

export async function uploadPortfolioMedia(file: File): Promise<{ url: string; type: "photo" | "video" } | { error: string }> {
  if (file.size > MAX) return { error: "file_too_large" };
  const type: "photo" | "video" = file.type.startsWith("video/") ? "video" : "photo";
  const { data: u } = await supabase.auth.getUser();
  const uid = u.user?.id;
  if (!uid) return { error: "no_session" };
  const ext = (file.name.split(".").pop() || (type === "video" ? "mp4" : "jpg")).toLowerCase();
  const path = `${uid}/${crypto.randomUUID()}.${ext}`;
  const up = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: true });
  if (up.error) return { error: up.error.message };
  return { url: supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl, type };
}

export async function listPublicPortfolio(slug: string): Promise<PortfolioItem[]> {
  const { data } = await supabase.rpc("_public_list_professional_portfolio", { _slug: slug });
  return Array.isArray(data) ? (data as Row[]).map(map) : [];
}
export async function listMyPortfolio(): Promise<PortfolioItem[]> {
  const { data } = await supabase.rpc("pro_list_my_portfolio");
  return Array.isArray(data) ? (data as Row[]).map(map) : [];
}
export async function addPortfolioItem(mediaUrl: string, mediaType: string, title: string, takenOn: string | null, description: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("pro_add_portfolio_item", {
    _media_url: mediaUrl, _media_type: mediaType, _title: title, _taken_on: takenOn, _description: description,
  });
  return error ? error.message : data === "ok" ? null : String(data);
}
export async function deletePortfolioItem(id: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("pro_delete_portfolio_item", { _id: id });
  return error ? error.message : data === "ok" ? null : String(data);
}
