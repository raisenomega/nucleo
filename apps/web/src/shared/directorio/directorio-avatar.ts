import { supabase } from "@shared/lib/supabase";

const MAX = 3 * 1024 * 1024; // 3 MB

// DIR-R18 · Sube la foto del pro a avatars/directorio/{auth.uid()}/{uuid}.{ext} (política avatars_directorio_write;
// AV-GLOBAL escanea el upload) y devuelve la URL pública. El guardado real de avatar_url lo hace setMyAvatar.
export async function uploadProAvatar(file: File): Promise<{ url: string } | { error: string }> {
  if (file.size > MAX) return { error: "file_too_large" };
  const { data: u } = await supabase.auth.getUser();
  const uid = u.user?.id;
  if (!uid) return { error: "no_session" };
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const path = `directorio/${uid}/${crypto.randomUUID()}.${ext}`;
  const up = await supabase.storage.from("avatars").upload(path, file, { contentType: file.type, upsert: true });
  if (up.error) return { error: up.error.message };
  return { url: supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl };
}

// DIR-R18 · Guarda avatar_url en la ficha propia vía RPC definer (gated auth.uid()). null si todo bien.
export async function setMyAvatar(url: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("set_my_pro_avatar", { _url: url });
  if (error) return error.message;
  return data === "ok" ? null : typeof data === "string" ? data : "error";
}
