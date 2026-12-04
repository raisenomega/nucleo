import { type Social, esc, iconImg } from "@connectors/application/signature-base";

// Redes de negocio: se detecta la red por la etiqueta o la URL y en la firma sale SOLO el icono oficial (PNG) clickable.
// Email-safe: los iconos se sirven como PNG desde /signature (Gmail descarta SVG inline). Solo las llenas se muestran.
const SLUGS = ["instagram", "facebook", "linkedin", "tiktok", "whatsapp", "youtube", "x"];
const detect = (url: string, label: string): string => {
  const l = label.trim().toLowerCase();
  if (SLUGS.includes(l)) return l;
  const s = `${url} ${label}`.toLowerCase();
  if (/instagram/.test(s)) return "instagram"; if (/tiktok/.test(s)) return "tiktok";
  if (/linkedin/.test(s)) return "linkedin"; if (/youtu/.test(s)) return "youtube";
  if (/wa\.me|whatsapp/.test(s)) return "whatsapp"; if (/facebook|fb\.com/.test(s)) return "facebook";
  if (/twitter|x\.com/.test(s)) return "x"; return "";
};

// Redes predeterminadas para el desplegable de configuración (la etiqueta = clave de la red).
export const NET_OPTIONS: { key: string; label: string }[] = [
  { key: "Instagram", label: "Instagram" }, { key: "Facebook", label: "Facebook" }, { key: "WhatsApp", label: "WhatsApp" },
  { key: "LinkedIn", label: "LinkedIn" }, { key: "TikTok", label: "TikTok" }, { key: "YouTube", label: "YouTube" }, { key: "X", label: "X" },
];

export function socialBadges(base: string, socials: Social[]): string {
  const items = socials.filter((s) => s.url.trim()).map((s) => {
    const key = detect(s.url, s.label);
    if (!key) return "";
    return `<a href="${esc(s.url)}" title="${esc(s.label || key)}" style="display:inline-block;margin-right:8px;text-decoration:none">${iconImg(base, key, 20, s.label || key)}</a>`;
  }).join("");
  return items ? `<div style="margin-top:8px">${items}</div>` : "";
}
