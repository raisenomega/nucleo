import { supabase } from "@shared/lib/supabase";

const BUCKET = "brand";
const MAX_BYTES = 3 * 1024 * 1024; // 3 MB (antes 500 KB · logos de alta resolución no entraban)
const EXT: Record<string, string> = {
  "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/svg+xml": "svg",
};

export type BrandAssetResult = { ok: true; publicUrl: string; path: string } | { ok: false; error: string };
type T = (k: "fileFormatUnsupported" | "fileTooLarge") => string;

// Cache-busting: la URL del asset es estática por {tenant}/{kind}.{ext}, así que reemplazar un logo por
// otro de la MISMA extensión da una URL idéntica y el navegador/CDN sirven la copia vieja. Añadir ?v=<stamp>
// (del updated_at del objeto, o ahora al subir) cambia la URL en cada reemplazo sin romper el cacheo entre subidas.
export const bustBrandUrl = (publicUrl: string, stamp?: string | null): string => {
  const v = stamp ? new Date(stamp).getTime() : Date.now();
  if (!Number.isFinite(v)) return publicUrl;
  return `${publicUrl}${publicUrl.includes("?") ? "&" : "?"}v=${v}`;
};

// Sube logo/favicon/agent del tenant a brand/{tenant}/{kind}.{ext}. Valida MIME+tamaño (sin tocar Storage si falla)
// y limpia huérfanos ({kind}.* previos) para que solo quede un asset por tipo. Devuelve la URL pública y el path.
export async function uploadBrandAsset(tenantId: string, kind: "logo" | "favicon" | "agent", file: File, t?: T): Promise<BrandAssetResult> {
  const msg = (fb: string, key: "fileFormatUnsupported" | "fileTooLarge") => (t ? t(key) : fb);
  const ext = EXT[file.type];
  if (!ext) return { ok: false, error: msg("Formato no soportado. Usa PNG, JPG, WebP o SVG.", "fileFormatUnsupported") };
  if (file.size > MAX_BYTES) return { ok: false, error: msg("Archivo demasiado grande. Máximo 3 MB.", "fileTooLarge") };
  const store = supabase.storage.from(BUCKET);
  const { data: files } = await store.list(tenantId);
  const stale = ((files as { name: string }[] | null) ?? [])
    .filter((f) => f.name.startsWith(`${kind}.`))
    .map((f) => `${tenantId}/${f.name}`);
  if (stale.length) await store.remove(stale);
  const path = `${tenantId}/${kind}.${ext}`;
  const { error } = await store.upload(path, file, { upsert: true, contentType: file.type });
  if (error) return { ok: false, error: error.message };
  return { ok: true, publicUrl: bustBrandUrl(store.getPublicUrl(path).data.publicUrl), path };
}
