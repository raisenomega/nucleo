import { supabase } from "@shared/lib/supabase";
import type { ProQuoteStyle } from "./pro-billing.types";

const MAX = 3 * 1024 * 1024; // 3 MB
type StyleRow = { primary_color: string | null; accent_color: string | null; logo_url: string | null };

// R5a · Sube el logo de cotización a avatars/directorio/{uid}/quote-logo/{uuid}.{ext} (AV-GLOBAL escanea). URL pública.
export async function uploadProQuoteLogo(file: File): Promise<{ url: string } | { error: string }> {
  if (file.size > MAX) return { error: "file_too_large" };
  const { data: u } = await supabase.auth.getUser();
  const uid = u.user?.id;
  if (!uid) return { error: "no_session" };
  const ext = (file.name.split(".").pop() || "png").toLowerCase();
  const path = `directorio/${uid}/quote-logo/${crypto.randomUUID()}.${ext}`;
  const up = await supabase.storage.from("avatars").upload(path, file, { contentType: file.type, upsert: true });
  if (up.error) return { error: up.error.message };
  return { url: supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl };
}

// R5a · Lee la plantilla de estilo del pro (RPC definer gated auth.uid()). null si aún no tiene.
export async function getProQuoteStyle(): Promise<ProQuoteStyle | null> {
  const { data, error } = await supabase.rpc("pro_get_quote_style");
  if (error) throw new Error(error.message);
  const r = (data as StyleRow[] | null)?.[0];
  return r ? { primaryColor: r.primary_color ?? "", accentColor: r.accent_color ?? "", logoUrl: r.logo_url } : null;
}

// R5a · Guarda la plantilla de estilo del pro (RPC definer gated auth.uid()). null = ok · string = error.
export async function saveProQuoteStyle(s: ProQuoteStyle): Promise<string | null> {
  const { error } = await supabase.rpc("pro_save_quote_style", { _primary: s.primaryColor, _accent: s.accentColor, _logo: s.logoUrl });
  return error ? error.message : null;
}
