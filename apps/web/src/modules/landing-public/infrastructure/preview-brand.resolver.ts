import { supabase } from "@shared/lib/supabase";

export type PreviewBrandColors = { primary: string | null; accent: string | null; mode: string | null };

// Colores del tenant de la SESIÓN (RLS: solo su propia fila de tenant_themes). Para el preview autenticado de
// páginas de servicio, que se ve en el dominio plataforma (sin tenant por host) y debe heredar la marca del CEO.
export async function resolvePreviewBrandColors(): Promise<PreviewBrandColors | null> {
  const { data: s } = await supabase.auth.getSession();
  if (!s.session) return null;
  const { data } = await supabase.from("tenant_themes").select("primary_color,accent_color,default_mode").limit(1);
  const r = (data as { primary_color: string | null; accent_color: string | null; default_mode: string | null }[] | null)?.[0];
  if (!r) return null;
  return { primary: r.primary_color, accent: r.accent_color, mode: r.default_mode };
}
